import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ItemRow = ({ icon, color, label, onPress }) => (
    <TouchableOpacity style={styles.itemRowButton} activeOpacity={0.8} onPress={onPress} >
        <Ionicons name={icon} size={35} color={color} />
        <Text style={styles.itemText}>{label}</Text>
        <Ionicons name="chevron-forward" size={30} color="grey" style={{ marginLeft: 'auto' }} />
    </TouchableOpacity>);

const SectionBox = ({ title, children }) => (
    <View style={styles.sectionBox}>
        <Text style={styles.sectionHeader}>{title}</Text>
        {children}
    </View>
);

export default function MoreScreen() {
    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator ={false} contentContainerStyle={{ paddingBottom: 24 }}>

            {/* Settings */}
            <SectionBox title="Settings">
                <ItemRow icon="color-palette" color="#F59E0B" label="Theme Customization" />
                <ItemRow icon="text" color="#3B82F6" label="Font & Layout Options" />
                <ItemRow icon="language" color="#10B981" label="Language Selection" />
                <ItemRow icon="notifications" color="#EF4444" label="Notification Preferences" />
                <ItemRow icon="lock-closed" color="#8B5CF6" label="Security Settings" />
                <ItemRow icon="cloud" color="#06B6D4" label="Cloud Sync Management" />
                <ItemRow icon="archive" color="#64748B" label="Storage Management" />
            </SectionBox>

            {/* Utilities */}
            <SectionBox title="Utilities">
                <ItemRow icon="swap-horizontal" color="#22C55E" label="Batch Operations" />
                <ItemRow icon="time" color="#9333EA" label="Recent Files" />
                <ItemRow icon="star" color="#F59E0B" label="Favorites" />
                <ItemRow icon="trash" color="#EF4444" label="Recycle Bin" />
                <ItemRow icon="folder" color="#10B981" label="File Organizer" />
                <ItemRow icon="search" color="#3B82F6" label="Advanced Search" />
            </SectionBox>

            {/* AI Tools */}
            <SectionBox title="AI Tools">
                <ItemRow icon="sparkles" color="#F59E0B" label="Document Summarizer" />
                <ItemRow icon="globe" color="#06B6D4" label="Translator" />
                <ItemRow icon="document-text" color="#22C55E" label="OCR History" />
                <ItemRow icon="copy" color="#8B5CF6" label="AI Templates" />
                <ItemRow icon="mic" color="#EF4444" label="Voice Input" />
            </SectionBox>

            {/* Career */}
            <SectionBox title="Career">
                <ItemRow icon="briefcase" color="#3B82F6" label="Job Board Integration" />
                <ItemRow icon="analytics" color="#10B981" label="Skill Gap Analysis" />
                <ItemRow icon="school" color="#9333EA" label="Course Recommendations" />
                <ItemRow icon="chatbubbles" color="#F59E0B" label="Interview Prep" />
                <ItemRow icon="calendar" color="#06B6D4" label="Career Tracker" />
            </SectionBox>

            {/* Extras */}
            <SectionBox title="Extras">
                <ItemRow icon="book" color="#22C55E" label="Tips & Tutorials" />
                <ItemRow icon="document" color="#3B82F6" label="Sample Resumes" />
                <ItemRow icon="bulb" color="#F59E0B" label="Daily Motivation" />
                <ItemRow icon="mail" color="#EF4444" label="Feedback & Support" />
                <ItemRow icon="information-circle" color="#8B5CF6" label="About App" />
            </SectionBox>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    itemRowButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.05)', // subtle background
        marginBottom: 8,
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 3,
        borderBottomWidth:0.5

    },
    itemText: {
        color: 'black',
        fontSize: 15,
        fontWeight: 'bold',
        marginLeft: 10,
    },

    container: { flex: 1, backgroundColor: '#ffffffff', padding: 16 },
    sectionBox: {
        backgroundColor: '#ffffffff',
        borderRadius: 12,
        padding: 12,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 10,
    },
    sectionHeader: {
        color: 'black',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#58e9f4ff',
        paddingBottom: 6,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        gap: 10,
    },
    itemText: {
        color: 'black',
        fontSize: 16,
        fontWeight: 'bold',
        paddingStart:8
    },
});
