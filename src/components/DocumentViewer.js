import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StatusBar,
    StyleSheet,
    Dimensions, ActivityIndicator,
    Alert, Image, PanResponder, Animated, Modal, TextInput, ScrollView
} from 'react-native';
import Pdf from 'react-native-pdf';
import FileViewer from 'react-native-file-viewer';
import Share from 'react-native-share';
import RNFS, { pathForBundle } from 'react-native-fs';
import * as DocumentPicker from '@react-native-documents/picker';


const screen = Dimensions.get('window');

const DocumentViewer = ({ navigation, route }) => {
    const { file } = route.params;
    const [saving, setSaving] = useState(false);
    const [savedPath, setSavedPath] = useState(null);
    const [stat, setStat] = useState(null);
    const [loading, setLoading] = useState(false);



    // Detect type
    const detectedType = useMemo(() => {
        const mime = (file?.type || '').toLowerCase();
        const name = (file?.name || '').toLowerCase();

        const hasExt = (ext) => name.endsWith(`.${ext}`);

        if (mime.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].some(hasExt)) {
            return 'image';
        }
        if (mime.includes('pdf') || hasExt('pdf')) {
            return 'pdf';
        }
        if (['doc', 'docx'].some(hasExt) || mime.includes('word')) {
            return 'doc';
        }
        if (['xls', 'xlsx', 'csv'].some(hasExt) || mime.includes('excel')) {
            return 'excel';
        }
        return 'unknown';
    }, [file]);

    useEffect(() => { if (detectedType === 'pdf' && file?.safeUri) { setLoading(true); } else { setLoading(false); } }, [detectedType, file?.safeUri]);

    console.log(file, 'dildar',)
    // Gather file stats if local
    useEffect(() => {
        let mounted = true;
        const fetchStat = async () => {
            try {
                if (!file?.uri) return;
                // RNFS can stat only for file:// or content://; content URIs may need copying first
                const isContentUri = file.uri.startsWith('content://');
                if (isContentUri) return; // Will show size after save
                const info = await RNFS.stat(file.uri);
                if (mounted) setStat(info);
            } catch (e) {
                // Ignore stat errors
            }
        };
        fetchStat();
        return () => {
            mounted = false;
        };
    }, [file]);

    const onBack = () => navigation.goBack();

    // Save a local copy into app's documents dir
    const saveLocalCopy = async () => {
        try {
            if (!file?.uri || !file?.name) return;
            setSaving(true);
            const dest = `${RNFS.DocumentDirectoryPath}/${Date.now()}_${sanitizeName(file.name)}`;
            if (file.uri.startsWith('content://')) {
                // Use library helper to keep a local copy if available
                try {
                    const localUri = await DocumentPicker.keepLocalCopy(file.uri);
                    await RNFS.copyFile(localUri, dest);
                } catch {
                    // Fallback: attempt direct copy, may fail on some content providers
                    await RNFS.copyFile(file.uri, dest);
                }
            } else {
                await RNFS.copyFile(file.uri, dest);
            }
            setSavedPath(dest);
            const info = await RNFS.stat(dest);
            setStat(info);
            Alert.alert('Saved', `Local copy saved:\n${dest}`);
        } catch (err) {
            Alert.alert('Save failed', `${err?.message || err}`);
        } finally {
            setSaving(false);
        }
    };

 
    return (
        <View style={styles.container}>
            {/* Renderer */}
            <View style={styles.viewer}>
                {detectedType === 'image' && <ImageViewer uri={file} />}
                {detectedType === 'pdf' && (
                    <PDFViewer uri={file} onLoadComplete={() => setLoading(false)}
                        onError={() => setLoading(false)}
                    />
                )}
                {detectedType === 'doc' && (
                    <OfficeViewerHint kind="Word" filePath={savedPath || file} />
                )}
                {detectedType === 'excel' && (
                    <OfficeViewerHint kind="Excel" filePath={savedPath || file} />
                )}

                {detectedType === 'unknown' && <UnknownViewer />}
            </View>
            {loading && (
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color="#007AFF" />
                </View>
            )}
        </View>
    );
};
// -------- Image viewer with zoom/pan/rotate ----------


const ImageViewer = ({ uri }) => {
    const scale = useRef(new Animated.Value(1)).current;
    const translateX = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(0)).current;

    const lastScale = useRef(1);
    const lastTranslate = useRef({ x: 0, y: 0 });
    const initialDistance = useRef(null); // 👈 separate ref for pinch distance

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: () => {
                lastScale.current = scale.__getValue();
                lastTranslate.current = {
                    x: translateX.__getValue(),
                    y: translateY.__getValue(),
                };
            },
            onPanResponderMove: (evt, gestureState) => {
                if (evt.nativeEvent.touches.length === 2) {
                    // Pinch zoom
                    const touch1 = evt.nativeEvent.touches[0];
                    const touch2 = evt.nativeEvent.touches[1];
                    const dx = touch1.pageX - touch2.pageX;
                    const dy = touch1.pageY - touch2.pageY;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (!initialDistance.current) {
                        initialDistance.current = distance;
                    } else {
                        const scaleFactor = distance / initialDistance.current;
                        scale.setValue(lastScale.current * scaleFactor);
                    }
                } else if (evt.nativeEvent.touches.length === 1) {
                    // Drag
                    translateX.setValue(lastTranslate.current.x + gestureState.dx);
                    translateY.setValue(lastTranslate.current.y + gestureState.dy);
                }
            },
            onPanResponderRelease: () => {
                initialDistance.current = null; // reset pinch distance
            },
        })
    ).current;

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }} {...panResponder.panHandlers}>
            <Animated.Image
                source={{ uri: uri.safeUri ? uri.safeUri : uri.uri }}
                style={{
                    width: screen.width,
                    height: screen.height * 0.6,
                    flex: 1,
                    transform: [
                        { scale },
                        { translateX },
                        { translateY },
                    ],
                }}
                resizeMode="contain"
            />
        </View>
    );
};


const MiniButton = ({ label, onPress }) => (
    <TouchableOpacity onPress={onPress} style={styles.miniBtn}>
        <Text style={styles.miniText}>{label}</Text>
    </TouchableOpacity>
);

// ---------- Enhanced PDFViewer with immersive UX ----------
const PDFViewer = ({ uri, onLoadComplete, onError }) => {
    const pdfRef = useRef(null);
    const [pages, setPages] = useState(0);
    const [page, setPage] = useState(1);

    // Bookmarks
    const [bookmarks, setBookmarks] = useState([]);

    // Notes
    const [noteModal, setNoteModal] = useState(false);
    const [noteText, setNoteText] = useState('');
    const [notes, setNotes] = useState({});
    const [bookmarkModal, setBookmarkModal] = useState(false);
    const [shownotes, setshownotes] = useState(false)
    const goToBookmark = (pg) => { pdfRef.current?.setPage(pg); setBookmarkModal(false); };
    // --- Handlers ---
    const addBookmark = () => {
        if (!bookmarks.includes(page)) {
            setBookmarks([...bookmarks, page]);
            Alert.alert('Bookmark Added', `Page ${page} bookmarked`);
        } else {
            Alert.alert('Already Bookmarked', `Page ${page} is already bookmarked`);
        }
    };

    const openNoteForPage = () => setNoteModal(true);

    const saveNote = () => {
        setNotes((n) => ({
            ...n,
            [page]: [...(n[page] || []), noteText],
        }));
        setNoteText('');
        setNoteModal(false);
    };

    const onPageChanged = (pageNumber) => setPage(pageNumber);

    // --- Render ---
    return (
        <View style={{ flex: 1, backgroundColor: 'black' }}>

            {/* Page badge */}
            <View style={styles.pageBadge}>
                <Text style={[styles.pageText, { color: 'black' }]}>
                    {page} / {pages}
                </Text>
            </View>

            {/* PDF viewer */}
            <Pdf
                ref={pdfRef}
                source={{ uri: uri.safeUri ? uri.safeUri : uri.uri }}
                style={{ flex: 1 }}
                enableAntialiasing
                onPageChanged={onPageChanged}
                onLoadComplete={(numberOfPages) => {
                    // your local logic
                    setPages(numberOfPages);
                    onLoadComplete?.(numberOfPages);
                }}
                onError={(error) => {
                    // your local logic
                    Alert.alert('PDF Error', error?.message || String(error));
                    onError?.(error);
                }}

                trustAllCerts={true}
            />

            {/* Floating toolbar */}
            <View style={styles.floating}>
                <MiniButton label="⭐" onPress={addBookmark} />
                <MiniButton label="📝" onPress={openNoteForPage} />
                <MiniButton label="📑" onPress={() => setBookmarkModal(true)} />
                <MiniButton label="🗒️" onPress={() => setshownotes(true)} />
            </View>

            {/* Bookmarks modal */}
            <Modal visible={bookmarkModal} transparent animationType="slide">
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Bookmarks</Text>
                        <ScrollView style={{ maxHeight: 300 }}>
                            {bookmarks.map((pg) => (
                                <TouchableOpacity key={pg} style={styles.bookmarkItem} onPress={() => goToBookmark(pg)}
                                >
                                    <Text style={styles.bookmarkText}>Page {pg}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                        <TouchableOpacity style={styles.cancelBtn} onPress={() => setBookmarkModal(false)}
                        >
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Notes modal */}
            <Modal visible={noteModal} transparent animationType="fade">
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <Text style={{ color: 'black', marginBottom: 8 }}>
                            Add note (page {page})
                        </Text>
                        <TextInput
                            value={noteText}
                            onChangeText={setNoteText}
                            placeholder="Type your note..."
                            placeholderTextColor="#888"
                            style={[styles.input, { color: 'black', borderColor: '#666' }]}
                            multiline
                        />
                        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>
                            <TouchableOpacity onPress={() => setNoteModal(false)}>
                                <Text style={{ color: 'black' }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={saveNote}>
                                <Text style={{ color: 'black', fontWeight: '600' }}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Notes list modal */}
            <Modal visible={shownotes} transparent animationType="slide">
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>All Notes</Text>
                        <ScrollView style={{ maxHeight: 400 }}>
                            {Object.entries(notes).map(([pg, pageNotes]) => (
                                <View key={pg} style={styles.noteSection}>
                                    <Text style={styles.notePage}>Page {pg}</Text>
                                    {pageNotes.map((n, idx) => (
                                        <Text key={idx} style={styles.noteText}>• {n}</Text>
                                    ))}
                                </View>
                            ))}
                        </ScrollView>
                        <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={() => setshownotes(false)}
                        >
                            <Text style={styles.cancelText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

        </View>
    );
};


// -------- Office viewer hint (open externally) ----------


const OfficeViewerHint = ({ kind, file }) => {
    
    filePath= file.safeUri ? file.safeUri : file.uri
    const openExternally = async () => {
        try {
            await FileViewer.open(filePath , {
                showOpenWithDialog: true,   // shows "Open with..." chooser
                showAppsSuggestions: true,  // suggests apps if none installed
            });
        } catch (err) {
            Alert.alert('Open failed', err?.message || String(err));
            console.log('Error opening file:', err);
        }
    };
    return (
        <View style={styles.hintContainer}>
            <Text style={styles.hintTitle}>{kind} viewer</Text>
            <Text style={styles.hintText}>
                This file type is best opened with a native app. Use the button below to open it externally.
                For in‑app advanced features, convert to PDF first (server‑side or via a separate pipeline).
            </Text>

            <TouchableOpacity onPress={openExternally} style={styles.openBtn}>
                <Text style={styles.openBtnText}>Open {kind} File</Text>
            </TouchableOpacity>
        </View>
    );
};



// -------- Unknown viewer ----------
const UnknownViewer = () => (
    <View style={styles.hintContainer}>
        <Text style={styles.hintTitle}>Unsupported typeddd</Text>
        <Text style={styles.hintText}>
            We couldn’t detect a supported type. Try Open or Share to view with a native app.
        </Text>
    </View>
);



const sanitizeName = (name) => name.replace(/[^\w.\-]/g, '_');

const formatBytes = (b) => {
    if (!b && b !== 0) return '';
    const units = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let v = Number(b);
    while (v >= 1024 && i < units.length - 1) {
        v /= 1024;
        i++;
    }
    return `${v.toFixed(1)} ${units[i]}`;
};

// -------- Styles ----------
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 10,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderColor: '#ddd',
    },
    loader: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)', // dim background
    },

    actions: { flexDirection: 'row', marginLeft: 'auto' },
    btn: { paddingHorizontal: 10, paddingVertical: 6, marginHorizontal: 4, backgroundColor: '#f2f2f2', borderRadius: 6 },
    btnText: { color: '#007AFF', fontWeight: '600' },
    title: { marginLeft: 10, fontSize: 16, fontWeight: '600', maxWidth: screen.width * 0.35 },
    meta: {
        paddingHorizontal: 10,
        justifyContent: 'space-between', paddingVertical: 8, flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#eee'
    },
    metaText: { color: '#555', marginBottom: 4 },
    viewer: { flex: 1 },

    // Image
    imageContainer: { flex: 1 },
    imageViewport: { flex: 1, alignItems: 'center', justifyContent: 'center' },

    // PDF
    modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', }, modalCard: { width: '80%', backgroundColor: '#FFF', borderRadius: 12, padding: 16, }, modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12, }, bookmarkItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#ddd', }, bookmarkText: { fontSize: 16 }, cancelBtn: { marginTop: 16, alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: '#eee', borderRadius: 8, }, cancelText: { fontSize: 15, fontWeight: '600' },
    pageBadge: {
        position: 'absolute',
        top: 6,
        right: 7,
        width: 50,
        height: 50,
        borderRadius: 25,                     // circle
        backgroundColor: 'rgba(123, 46, 5, 0.3)',   // half transparent dark
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 20,
        elevation: 0,                         // shadow on Android
        shadowColor: '#000',                  // shadow on iOS
        shadowOpacity: 0.3,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    pageText: {
        color: 'black',
        fontSize: 12,
        fontWeight: 'bold',
    },
    floating: {
        position: 'absolute',
        right: 5, bottom: 20,
        backgroundColor: 'rgba(69, 71, 72, 0.21)',
        borderRadius: 15, padding: 4, gap: 8,
        flexDirection: 'column',
    }, miniBtn: {
        paddingHorizontal: 10,
        paddingVertical: 8, borderRadius: 20,
        backgroundColor: 'rgba(9, 9, 9, 0.3)',
    },
    elevation: 10,
    miniText: { color: '#FFF', fontSize: 16 }, modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', }, modalCard: { width: '90%', borderRadius: 12, padding: 12, backgroundColor: 'rgba(255,255,255,0.95)', }, input: { minHeight: 80, borderWidth: 1, borderRadius: 8, padding: 8, marginBottom: 12, },


    // Hints
    hintContainer: { padding: 16 },
    hintTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
    hintText: { color: '#555' },
});

export default DocumentViewer;
