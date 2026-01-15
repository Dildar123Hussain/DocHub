import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    Image,
    FlatList,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    Dimensions, Modal, Alert
} from 'react-native';
import DocumentScanner from 'react-native-document-scanner-plugin';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import Icon from 'react-native-vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');
const ITEM_SIZE = (width - 48) / 2;

const Scan = () => {
    const route = useRoute();
    const [scannedImages, setScannedImages] = useState(route.params?.scannedImages || []);
    const [savedFiles, setSavedFiles] = useState([]);
    const [saveOptions, setSaveOptions] = useState({ jpg: false, pdf: false });
    const [docName, setDocName] = useState('scan_document');
    const [selectedFile, setSelectedFile] = useState(null);

    const [actionFile, setActionFile] = useState(null);
    const [isModalVisible, setModalVisible] = useState(false);

    const [renameModalVisible, setRenameModalVisible] = useState(false);
    const [renameInput, setRenameInput] = useState('');
    const [fileToRename, setFileToRename] = useState(null);

    const openScanner = async () => {
        try {
            const { scannedImages: result } = await DocumentScanner.scanDocument();
            if (result && result.length > 0) {
                setScannedImages(result);
            }
        } catch (err) {
            console.warn(err);
        }
    };
    useEffect(() => {
        if (route.params?.scannedImages) {
            setScannedImages(route.params.scannedImages);
        }
    }, [route.params?.scannedImages]);



    const isFocused = useIsFocused();

    useEffect(() => {
        if (isFocused) {
            const loadFiles = async () => {
                try {
                    const files = await RNFS.readDir(RNFS.DocumentDirectoryPath);
                    const formatted = files.map(f => ({
                        type: f.name.endsWith('.pdf') ? 'pdf' : 'image',
                        path: f.path,
                    }));
                    setSavedFiles(formatted);

                    if (formatted.length === 0) {
                        openScanner();
                    }
                } catch (err) {
                    console.warn('Error reading files', err);
                }
            };

            loadFiles();
        }
    }, [isFocused]);


    const saveAsJPG = async () => {
        if (!scannedImages || scannedImages.length === 0) return;
        const newFiles = [];
        for (let i = 0; i < scannedImages.length; i++) {
            const destPath = `${RNFS.DocumentDirectoryPath}/${docName}_${Date.now()}_${i}.jpg`;
            await RNFS.copyFile(scannedImages[i], destPath);
            newFiles.push({ type: 'image', path: destPath });
        }
        setSavedFiles(prev => [...prev, ...newFiles]);
    };

    const saveAsPDF = async () => {
        try {
            const destPath = `${RNFS.DocumentDirectoryPath}/${docName}_${Date.now()}.pdf`;
            await RNFS.writeFile(destPath, '%PDF-1.4\n%…', 'utf8');
            setSavedFiles(prev => [...prev, { type: 'pdf', path: destPath }]);
        }
        catch (err) { console.error('Error saving PDF:', err); }
    };

    const handleConfirm = async () => {
        if (saveOptions.jpg) await saveAsJPG();
        if (saveOptions.pdf) await saveAsPDF();
        if (!saveOptions.jpg && !saveOptions.pdf) {
            alert('Please select at least one option');
            return;
        }
        setScannedImages([]); // clear preview
        setSaveOptions({ jpg: false, pdf: false });
        setDocName('scan_document'); // reset name
        alert('Saved successfully');
    };

    const shareFile = async (file) => {
        const destPath = `${RNFS.CachesDirectoryPath}/${file.path.split('/').pop()}`;
        await RNFS.copyFile(file.path, destPath);
        await Share.open({ url: 'file://' + destPath, type: file.type === 'pdf' ? 'application/pdf' : 'image/jpeg', failOnCancel: false, });
    };

    const openActionSheet = (file) => {
        setActionFile(file);
        setModalVisible(true);
    };

    const closeActionSheet = () => {
        setModalVisible(false);
        setActionFile(null);
    };


    const openRenameModal = (file) => {
        setFileToRename(file);
        const currentName = file.path.split('/').pop().replace(/\.(pdf|jpg)$/, '');
        setRenameInput(currentName); setRenameModalVisible(true);
    };

    const handleRename = async () => {
        if (!renameInput || !fileToRename)
            return; try {
                const extension = fileToRename.type === 'pdf' ? '.pdf' : '.jpg';
                const newPath = `${RNFS.DocumentDirectoryPath}/${renameInput}${extension}`;
                await RNFS.moveFile(fileToRename.path, newPath);
                setSavedFiles((prev) => prev.map((f) => f.path === fileToRename.path ? { ...f, path: newPath } : f));
                setRenameModalVisible(false);
                setFileToRename(null);
                setRenameInput('');
            }
        catch (err) { console.warn('Error renaming file:', err); }
    };

    const deleteFile = (file) => {
        Alert.alert('Delete File',
            'Are you sure you want to delete this document?', [{
                text: 'Cancel', style: 'cancel'
            },
            {
                text: 'Delete', style: 'destructive', onPress: async () => {
                    try {
                        await RNFS.unlink(file.path);
                        setSavedFiles((prev) => prev.filter((f) => f.path !== file.path));
                    }
                    catch (err) { console.warn('Error deleting file:', err); }
                },
            },]);
    };


    const renderFileItem = ({ item }) => {
        const fileName = item.path.split('/').pop();
        return (
            <TouchableOpacity onPress={() => setSelectedFile(item)} style={styles.fileItem}>
                {item.type === 'image' ? (
                    <Image source={{ uri: 'file://' + item.path }} style={styles.fileImage} />
                ) : (
                    <View style={styles.pdfBox}>
                        <Text style={styles.pdfText}>PDF</Text>
                    </View>
                )}
                <View style={styles.fileFooter}>
                    <Text style={styles.fileName} numberOfLines={1}>{fileName}</Text>
                    <TouchableOpacity onPress={() => openActionSheet(item)}>
                        <Icon name="ellipsis-vertical" size={22} color="#333" />
                    </TouchableOpacity>

                </View>
            </TouchableOpacity>
        );
    };


    return (
        <View style={styles.container}>

            <Modal
                visible={renameModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setRenameModalVisible(false)}
            >
                <View style={styles.modalOverlay2}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>Rename File</Text>
                        <TextInput
                            style={styles.modalInput}
                            value={renameInput}
                            onChangeText={setRenameInput}
                            placeholder="Enter new name"
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity onPress={() => setRenameModalVisible(false)} style={styles.cancelBtn}>
                                <Text style={styles.btnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleRename} style={styles.okBtn}>
                                <Text style={styles.btnText}>OK</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>


            <Modal
                visible={isModalVisible}
                transparent
                animationType="slide"
                onRequestClose={closeActionSheet}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <TouchableOpacity style={styles.modalOption} onPress={() => { shareFile(actionFile); closeActionSheet(); }}>
                            <Icon name="share-social" size={22} color="#007AFF" />
                            <Text style={styles.modalText}>Share</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.modalOption}
                            onPress={() => { openRenameModal(actionFile); closeActionSheet(); }}
                        >
                            <Icon name="create" size={22} color="#FF9500" />
                            <Text style={styles.modalText}>Rename</Text>
                        </TouchableOpacity>


                        <TouchableOpacity style={styles.modalOption} onPress={() => { deleteFile(actionFile); closeActionSheet(); }}>
                            <Icon name="trash" size={22} color="#FF3B30" />
                            <Text style={styles.modalText}>Delete</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.modalOption} onPress={closeActionSheet}>
                            <Icon name="close" size={22} color="#8E8E93" />
                            <Text style={styles.modalText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>


            {selectedFile ? (
                // Detail view
                <View style={styles.preview}>

                    <TouchableOpacity activeOpacity={0.8} style={styles.backArrow} onPress={() => setSelectedFile(null)}>
                        <Icon name="arrow-back" size={28} color="white" />
                    </TouchableOpacity>

                    {selectedFile.type === 'image' ? (
                        <Image source={{ uri: 'file://' + selectedFile.path }} style={styles.fullImage} />
                    ) : (
                        // Use a PDF viewer component for actual PDF rendering
                        <Text style={styles.pdfText}>Open PDF here</Text>
                        // Example: <Pdf source={{uri: 'file://' + selectedFile.path}} style={styles.fullPdf} />
                    )}
                </View>
            ) : (
                // Your existing logic
                <>
                    {scannedImages.length > 0 ? (
                        <View style={styles.preview}>
                            <Image source={{ uri: scannedImages[0] }} style={styles.image} />
                            <Text style={styles.label}>Document name:</Text>
                            <TextInput
                                style={styles.input}
                                value={docName}
                                onChangeText={setDocName}
                                placeholder="Enter document name"
                            />

                            <Text style={styles.label}>Select formats to save:</Text>
                            <View style={styles.optionGroup}>
                                <TouchableOpacity
                                    style={styles.option}
                                    onPress={() => setSaveOptions({ ...saveOptions, jpg: !saveOptions.jpg })}
                                >
                                    <View style={[styles.checkbox, saveOptions.jpg && styles.checked]} />
                                    <Text style={styles.optionText}>Save as JPG</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.option}
                                    onPress={() => setSaveOptions({ ...saveOptions, pdf: !saveOptions.pdf })}
                                >
                                    <View style={[styles.checkbox, saveOptions.pdf && styles.checked]} />
                                    <Text style={styles.optionText}>Save as PDF</Text>
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
                                <Text style={styles.confirmText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <>
                            <TouchableOpacity style={styles.openScannerBtn} onPress={openScanner}>
                                <Text style={styles.openScannerText}>Open Scanner</Text>
                            </TouchableOpacity>
                            {savedFiles.length > 0 && (
                                <FlatList
                                    data={savedFiles}
                                    showsVerticalScrollIndicator={false}
                                    keyExtractor={(item, index) => index.toString()}
                                    renderItem={renderFileItem}
                                    numColumns={2}
                                    contentContainerStyle={styles.grid}
                                />
                            )}
                        </>
                    )}
                </>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    modalOverlay2: {
        flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)',
    }, modalBox: { width: '80%', backgroundColor: '#fff', borderRadius: 12, padding: 20, },
    modalTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12, },
    modalInput: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, marginBottom: 16, },
    modalActions: { flexDirection: 'row', justifyContent: 'flex-end', },
    cancelBtn: { marginRight: 12, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#ccc', borderRadius: 8, },
    okBtn: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#007AFF', borderRadius: 8, },
    btnText: { color: '#fff', fontWeight: '600', },
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        paddingVertical: 20,
        paddingHorizontal: 16,
        justifyContent: 'center',
        alignItems: 'center'
    },
    modalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    modalText: {
        marginLeft: 12,
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
    },

    container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16 },
    preview: { alignItems: 'center', marginBottom: 20 },
    image: { width: width * 0.85, height: height * 0.5, resizeMode: 'contain' },
    label: { fontSize: 17, fontWeight: 'bold', marginBottom: 10, color: 'black', paddingTop: 10 },
    fullImage: { width: '100%', height: '100%', resizeMode: 'contain' },
    backBtn: {
        marginTop: 16,
        backgroundColor: '#007AFF',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    backText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    fullPdf: { flex: 1, width: '100%' },

    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        width: '80%',
        marginBottom: 15,
    },
    optionGroup: { marginBottom: 20 },
    option: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#007AFF',
        marginRight: 8,
    },
    checked: { backgroundColor: '#007AFF' },
    optionText: { fontSize: 15, color: '#333' },
    confirmBtn: {
        backgroundColor: '#007AFF',
        paddingVertical: 10,
        paddingHorizontal: width * 0.13,
        borderRadius: 8,
        elevation: 3
    },
    confirmText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
    openScannerBtn: {
        backgroundColor: '#007AFF',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignSelf: 'center',
        marginBottom: 10,
    },
    openScannerText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    grid: { marginTop: 10 },
    fileItem: {
        width: ITEM_SIZE,
        margin: 5,
        borderRadius: 15,
        padding: 5,
        backgroundColor: 'white',
        overflow: 'hidden',
        elevation: 5,
    },
    backArrow: {
        position: 'absolute',
        zIndex: 10,
        left: 2,
        backgroundColor: 'rgba(8, 12, 247, 0.35)',
        borderRadius: 20,
        padding: 7,
    },

    fileImage: {
        width: '100%',
        height: ITEM_SIZE - 40,
        resizeMode: 'cover',
    },
    pdfBox: {
        width: '100%',
        height: ITEM_SIZE - 40,
        backgroundColor: '#EF4444',
        justifyContent: 'center',
        alignItems: 'center',
    },
    pdfText: { color: '#fff', fontSize: 18, fontWeight: '700' },
    fileFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 6,
        backgroundColor: '#fff',
    },
    fileName: { flex: 1, fontSize: 12, color: '#333', marginRight: 6 },
});

export default Scan;
