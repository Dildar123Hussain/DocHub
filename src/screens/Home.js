// HomeScreen.tsx
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    ScrollView,
    TouchableOpacity, Modal, Dimensions, Share
} from 'react-native';
import RNFS from 'react-native-fs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DocumentPicker from '@react-native-documents/picker';
import DocumentScanner from 'react-native-document-scanner-plugin';
import {resumeActions } from '../utilities/resumeActions'
import buildresume from '../components/BuildResume'

export default function HomeScreen({ navigation }) {

    const [userdata, setuserdata] = useState(null);
    useEffect(() => {
        const loadUser = async () => {
            try {
                const storedUser = await AsyncStorage.getItem("userData");
                if (storedUser) {
                    const parsedUser = JSON.parse(storedUser);
                    setuserdata(parsedUser);
                }
            }
            catch (error) {
                console.error("Error loading user data:", error);
            }
        }; loadUser();
    }, []);

    const currentHour = new Date().getHours();
    let greetingMessage = '';
    if (currentHour < 12) { greetingMessage = 'Good Morning'; }
    else if (currentHour < 18) {
        greetingMessage = 'Good Afternoon';
    }
    else { greetingMessage = 'Good Evening'; }

    async function getSafeFileUri(file) {
        // Prefer fileCopyUri if available
        if (file.fileCopyUri) {
            return file.fileCopyUri;
        }
        // If only content:// is available, copy it manually
        if (file.uri.startsWith('content://')) {
            const destPath = `${RNFS.CachesDirectoryPath}/${file.name}`;
            await RNFS.copyFile(file.uri, destPath);
            return `file://${destPath}`;
        }

        // Already a file:// path
        return file.uri;
    }

    const [recentFiles, setRecentFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [showMenu, setShowMenu] = useState(false);

    const openDocs = async () => {
        try {
            const res = await DocumentPicker.pick({
                type: [
                    DocumentPicker.types.images,   // jpg, png
                    DocumentPicker.types.pdf,      // pdf
                    DocumentPicker.types.doc,      // doc
                    DocumentPicker.types.docx,     // docx
                    DocumentPicker.types.xls,      // xls
                    DocumentPicker.types.xlsx      // xlsx
                ],
                allowMultiSelection: false,
                copyTo: 'cachesDirectory',
            });
            const file = res[0];
            const safeUri = await getSafeFileUri(file);
            addRecentFile({ ...file, safeUri });
            navigation.navigate('DocumentView', { file: { ...file, safeUri } });
        } catch (err) {
            // New way to check cancellation
            if (DocumentPicker.isErrorWithCode(err, DocumentPicker.errorCodes.CANCELED)) {
                console.log("User cancelled document picker");
            } else {
                console.error("Document pick error:", err);
            }
        }
    };

    const addRecentFile = (file) => {
        const ext = file.name.split('.').pop().toLowerCase();
        const iconMap = {
            pdf: { icon: 'file-pdf', lib: 'FontAwesome5', color: '#E53E3E' },
            doc: { icon: 'file-word', lib: 'FontAwesome5', color: '#3182CE' },
            docx: { icon: 'file-word', lib: 'FontAwesome5', color: '#3182CE' },
            xls: { icon: 'file-excel', lib: 'FontAwesome5', color: '#38A169' },
            xlsx: { icon: 'file-excel', lib: 'FontAwesome5', color: '#38A169' },
            jpg: { icon: 'image', lib: 'Feather', color: '#F59E0B' },
            jpeg: { icon: 'image', lib: 'Feather', color: '#F59E0B' },
            png: { icon: 'image', lib: 'Feather', color: '#F59E0B' },
        };

        const meta = iconMap[ext] || { icon: 'file', lib: 'Feather', color: '#94A3B8' };
        setRecentFiles((prev) => {
            const updated = [{ name: file.name, uri: file.safeUri, ...meta }, ...prev];
            return updated.slice(0, 8);
        });
    };

    const openMenu = (file) => {
        setSelectedFile(file);
        setShowMenu(true);
    };
    const closeMenu = () => {
        setSelectedFile(null);
        setShowMenu(false);
    };
    const handleAction = (action) => {
        if (action === 'delete') {
            console.log('Delete file:', selectedFile.name);
            setRecentFiles((prevFiles) => prevFiles.filter((file) => file.name !== selectedFile.name));
        }
        else if (action === 'share') {
            console.log('Share file:', selectedFile.name);
            Share.share({
                message: `Check out this file: ${selectedFile.name}`,
                url: selectedFile.path,
                title: selectedFile.name,
            })
                .catch((error) => console.log(error));
        }
        else if (action === 'rename') { console.log('Rename file:', selectedFile.name); }
        closeMenu();
    };

    const handlsummary = () => {
        const latestPdf = recentFiles.find(file => file.name.toLowerCase().endsWith('.pdf'));
        if (latestPdf) {
            console.log('Latest opened PDF file:', latestPdf.name, latestPdf.uri);
            //api call with model to generate summary of this pdf
            //will do later
        } else {
            console.log('No PDF file found in recentFiles');
        }

    }

    const handlescansave = async () => {
        try {
            const { scannedImages } = await DocumentScanner.scanDocument();
            if (scannedImages && scannedImages.length > 0) {
                navigation.navigate('scan', { scannedImages });
            } else {
                navigation.navigate('HomeScreen');
            }
        } catch (err) {
            console.warn(err);
            navigation.navigate('HomeScreen');
        }
    }


    return (
        <View style={styles.container}>
            {/* Decorative background layers */}
            <View style={styles.bgLayerTop} />
            <View style={styles.bgLayerBottom} />

            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.headerRow}>
                    <Text style={styles.title}>Document Hub</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Profile')} activeOpacity={0.7} style={styles.profilePill}>
                        <Text style={styles.profileInitials}>
                            {userdata?.name
                                ? userdata.name
                                    .split(" ")              // split into words
                                    .slice(0, 2)             // take first 2 words
                                    .map(word => word[0].toUpperCase()) // take first letter in caps
                                    .join("")                // join together
                                : "YU"}
                        </Text>

                    </TouchableOpacity>
                </View>
                <Text style={styles.greeting}>
                    {`${greetingMessage}, ${userdata?.name || "unknown"}`}
                </Text>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color="#8FA0B8" />
                    <TextInput
                        placeholder="Search documents, scans, resumes…"
                        placeholderTextColor="#8FA0B8"
                        style={styles.searchInput}
                    />
                    <TouchableOpacity style={styles.addButton}>
                        <Ionicons name="add-circle" size={22} color="#0F172A" />
                    </TouchableOpacity>
                </View>

                {/* Quick Access Grid */}
                <View style={styles.grid}>
                    <QuickButton icon="file-plus" label="Open Docs" color="#FF6B6B" iconLib="Feather" onPress={openDocs} />
                    <QuickButton icon="camera" label="Scan & Save" color="#4D96FF" iconLib="Feather" onPress={handlescansave} />
                    <QuickButton icon="id-card" label="Resume Builder" color="#3B82F6" iconLib="FontAwesome5" onPress={resumeActions.create} />
                    <QuickButton icon="file-document-edit" label="Templates" color="#2DD4BF" iconLib="MaterialCommunityIcons" onPress={()=>navigation.navigate('BuildResume')} />
                    <QuickButton icon="autorenew" label="Convert" color="#F59E0B" iconLib="MaterialIcons" />
                    <QuickButton icon="robot" label="AI Tools" color="#8B5CF6" iconLib="MaterialCommunityIcons" />
                </View>

                {/* Smart Suggestions */}
                <View style={styles.suggestionCard}>
                    <MaterialIcons name="lightbulb-outline" size={18} color="#FACC15" />
                    <Text style={styles.suggestionText}>Summarize last opened PDF</Text>
                    <TouchableOpacity
                        onPress={handlsummary}
                        style={styles.suggestionChip}>
                        <Text style={styles.suggestionChipText}>Run</Text>
                    </TouchableOpacity>
                </View>

                {/* Recent Files */}
                <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionTitle}>Recent Files</Text>
                    <TouchableOpacity>
                        <Text style={styles.link}>View all</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.recentFiles}>
                    {recentFiles.map((file, index) => (
                        <TouchableOpacity
                            activeOpacity={0.6}
                            onPress={() => navigation.navigate('DocumentView', { file: file })}
                            key={index} style={styles.fileItem}>
                            {(() => {
                                const Icon = getIconComponent(file.lib);
                                return <Icon name={file.icon} size={20} color={file.color} />;
                            })()}
                            <Text style={styles.fileText} numberOfLines={1}>{file.name}</Text>
                            <TouchableOpacity
                                onPress={() => openMenu(file)}
                                style={styles.fileAction}>
                                <Ionicons name="ellipsis-horizontal" size={16} color="#94A3B8" />
                            </TouchableOpacity>
                        </TouchableOpacity>
                    ))}
                </View>

                <Modal transparent visible={showMenu} animationType="slide" onRequestClose={closeMenu} >
                    {/* Overlay to close when tapped */}
                    <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeMenu}>
                        <View style={styles.menu}>
                            <TouchableOpacity onPress={() => handleAction('delete')} style={styles.menuItem}>
                                <Text style={styles.menuText}>Delete</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleAction('share')} style={styles.menuItem}>
                                <Text style={styles.menuText}>Share</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleAction('rename')} style={styles.menuItem}>
                                <Text style={styles.menuText}>Rename</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={closeMenu} style={styles.menuItem}>
                                <Text style={[styles.menuText, { color: 'red' }]}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </Modal>


                {/* Widgets */}
                <View style={styles.widgetRow}>
                    <WidgetButton label="Create New" icon="file-plus" color="#FBBF24" iconLib="Feather" />
                    <WidgetButton label="Convert to Word" icon="file-word" color="#60A5FA" iconLib="FontAwesome5" />
                </View>
                <View style={styles.widgetRow}>
                    <WidgetButton label="Resume Score: 85" icon="shield-check" color="#F87171" iconLib="MaterialCommunityIcons" />
                    <WidgetButton label="Ask Document…" icon="chat" color="#A78BFA" iconLib="Entypo" />
                </View>

                {/* Info pills */}
                <View style={styles.infoRow}>
                    <InfoPill icon="cloud-outline" text="Synced 4m ago" />
                    <InfoPill icon="notifications-outline" text="2 updates" />
                    <InfoPill icon="people-outline" text="Shared: 3 docs" />
                </View>

                {/* Storage Overview */}
                <View style={styles.storageCard}>
                    <View style={styles.storageHeader}>
                        <Text style={styles.storageTitle}>Storage Overview</Text>
                        <Text style={styles.storageMeta}>17.1 GB available</Text>
                    </View>
                    <View style={styles.storageBar}>
                        <View style={[styles.barChunk, { width: '40%', backgroundColor: '#60A5FA' }]} />
                        <View style={[styles.barChunk, { width: '25%', backgroundColor: '#34D399' }]} />
                        <View style={[styles.barChunk, { width: '15%', backgroundColor: '#F59E0B' }]} />
                    </View>
                    <View style={styles.legendRow}>
                        <Legend label="Docs" color="#60A5FA" />
                        <Legend label="Images" color="#34D399" />
                        <Legend label="Other" color="#F59E0B" />
                    </View>
                </View>

                {/* Calendar */}
                <View style={styles.calendarCard}>
                    <View style={styles.sectionHeaderRow}>
                        <Text style={styles.sectionTitle}>Upcoming</Text>
                        <TouchableOpacity>
                            <Text style={styles.link}>Open calendar</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.eventRow}>
                        <Ionicons name="calendar-outline" size={18} color="#60A5FA" />
                        <Text style={styles.eventText}>Fri, 11:00 — Submit project report.docx</Text>
                    </View>
                    <View style={styles.eventRow}>
                        <Ionicons name="calendar-outline" size={18} color="#34D399" />
                        <Text style={styles.eventText}>Mon, 15:30 — Sign contract.pdf</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Tab Bar (visual only here) */}

        </View>
    );
}

function QuickButton({ icon, label, color, iconLib, onPress }) {
    const Icon = getIconComponent(iconLib);
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.92} style={[styles.quickButton, { backgroundColor: color }]}>
            <Icon name={icon} size={25} color="#fff" />
            <Text style={styles.quickLabel}>{label}</Text>
        </TouchableOpacity>);
}


function WidgetButton({ icon, label, color, iconLib }) {
    const Icon = getIconComponent(iconLib);
    return (
        <TouchableOpacity activeOpacity={0.92} style={[styles.widgetButton, { backgroundColor: color }]}>
            <Icon name={icon} size={25} color="#0F172A" />
            <Text style={styles.widgetLabel}>{label}</Text>
        </TouchableOpacity>);
}
// Tab icon component 
function TabIcon({ icon, label, active }) {
    return (
        <View style={[styles.tabItem, active && styles.tabActive]}>
            <Ionicons name={icon} size={25} color={active ? '#0F172A' : '#E2E8F0'} />
            <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
        </View>
    )
}

// Info pill component
function InfoPill({ icon, text }) {
    return (
        <View style={styles.infoPill}>
            <Ionicons name={icon} size={16} color="#93C5FD" />
            <Text style={styles.infoPillText}>{text}</Text>
        </View>);
}
// Legend component 
function Legend({ label, color }) {
    return (
        <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: color }]} />
            <Text style={styles.legendText}>{label}</Text>
        </View>
    );
}

// Helper to pick icon library
function getIconComponent(lib) {
    switch (lib) {
        case 'Feather': return Feather;
        case 'FontAwesome5': return FontAwesome5;
        case 'MaterialIcons': return MaterialIcons;
        case 'MaterialCommunityIcons': return MaterialCommunityIcons;
        case 'Entypo': return Entypo;
        default: return Ionicons;
    }
}


/* Styles */
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#ffffffff' },
    fileItem: { flexDirection: 'row', alignItems: 'center', padding: 10, },
    fileText: { flex: 1, marginLeft: 8, }, fileAction: { padding: 6, },
    overlay: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0)', alignItems: 'center', justifyContent: 'center'
    },
    menu: { backgroundColor: '#fff', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 15 },
    menuItem: { paddingVertical: 12, paddingHorizontal: 16, }, menuText: { fontSize: 16, },

    // Decorative soft layers for depth
    bgLayerTop: {
        position: 'absolute',
        top: -120,
        left: -80,
        right: -80,
        height: 260,
        borderBottomRightRadius: 180,
        borderBottomLeftRadius: 180,
        backgroundColor: '#0B1223',
        opacity: 0.7,
    },
    bgLayerBottom: {
        position: 'absolute',
        bottom: -140,
        left: -60,
        right: -60,
        height: 280,
        borderTopRightRadius: 180,
        borderTopLeftRadius: 180,
        backgroundColor: '#10203F',
        opacity: 0.5,
    },

    scrollContainer: { padding: 16, paddingBottom: 10 },

    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    title: { fontSize: 26, fontWeight: '800', color: '#FFFFFF' },
    profilePill: {
        backgroundColor: '#FDBA74',
        borderRadius: 16,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    profileInitials: { color: '#0F172A', fontWeight: '700' },
    greeting: { fontSize: 15, color: '#CBD5E1', marginTop: 6, marginBottom: 12 },

    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#12223F',
        borderRadius: 14,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderWidth: 1,
        borderColor: '#1F3A64',
        marginBottom: 16,
    },
    searchInput: { flex: 1, color: '#E5E7EB', marginLeft: 8, fontSize: 14 },
    addButton: {
        backgroundColor: '#4ADE80',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        marginLeft: 8,
    },

    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 14 },
    quickButton: {
        width: '48%',
        paddingVertical: 14,
        borderRadius: 14,
        marginBottom: 12,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 4,
    },
    quickLabel: { color: '#fff', marginTop: 6, fontSize: 12, fontWeight: '600', textAlign: 'center' },

    suggestionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#13284C',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#1E3A66',
        marginBottom: 14,
    },
    suggestionText: { color: '#FACC15', marginLeft: 8, fontSize: 13, flex: 1 },
    suggestionChip: {
        backgroundColor: '#FACC15',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    suggestionChipText: { color: '#0F172A', fontWeight: '700', fontSize: 12 },

    sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    sectionTitle: { color: 'black', fontSize: 18, fontWeight: 'bold', marginBottom: 8, marginTop: 6, paddingStart: 3 },
    link: { color: 'grey', fontSize: 12 },

    recentFiles: { marginBottom: 12 },
    fileItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0F1E38',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 10,
        marginBottom: 8,
    },
    fileText: { color: '#E2E8F0', marginLeft: 8, flex: 1 },
    fileAction: { paddingHorizontal: 6, paddingVertical: 4, borderRadius: 8 },

    widgetRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    widgetButton: {
        flex: 1,
        marginHorizontal: 5,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FBBF24',
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 4,
    },
    widgetLabel: { color: '#0F172A', fontSize: 12, fontWeight: '700', marginTop: 6, textAlign: 'center' },

    infoRow: { flexDirection: 'row', marginBottom: 12 },
    infoPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0E1C36',
        borderColor: '#1E3A66',
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        marginRight: 8,
    },
    infoPillText: { color: '#9FB3D9', marginLeft: 6, fontSize: 12 },

    storageCard: {
        backgroundColor: '#0F1E38',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#1E3A66',
        marginBottom: 14,
    },
    storageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    storageTitle: { color: '#FFFFFF', fontWeight: '700' },
    storageMeta: { color: '#93C5FD', fontSize: 12 },
    storageBar: {
        height: 8,
        backgroundColor: '#0C1730',
        borderRadius: 6,
        overflow: 'hidden',
        marginTop: 10,
    },
    barChunk: { height: '100%' },
    legendRow: { flexDirection: 'row', marginTop: 10 },
    legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 12 },
    legendDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
    legendText: { color: '#9FB3D9', fontSize: 12 },

    calendarCard: {
        backgroundColor: '#0F1E38',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#1E3A66',
        marginBottom: 24,
    },
    eventRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
    eventText: { color: '#E2E8F0', marginLeft: 8, fontSize: 12 },

    tabBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-around',
        backgroundColor: '#93C5FD',
        paddingVertical: 10,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    tabItem: { alignItems: 'center', paddingHorizontal: 8 },
    tabActive: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    tabLabel: { color: '#E2E8F0', fontSize: 10, marginTop: 2, fontWeight: '600' },
    tabLabelActive: { color: '#0F172A' },
});
