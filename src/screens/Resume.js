import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window')
const ActionButton = ({ iconSet: IconSet, iconName, label, color }) => (
    <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: color }]}>
        <IconSet name={iconName} size={60} color="#fff" />
        <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
);

const Section = ({ title, children }) => (
    <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={styles.grid}>{children}</View>
    </View>
);

export default function ResumeScreen() {
    return (
        <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
            <Section title="Resume Builder">
                <ActionButton iconSet={Ionicons} iconName="document-text" label="Create Resume" color="#EF4444" />
                <ActionButton iconSet={Ionicons} iconName="create" label="Edit Resume" color="#3B82F6" />
                <ActionButton iconSet={MaterialCommunityIcons} iconName="file-document-edit" label="Choose Template" color="#F59E0B" />
                <ActionButton iconSet={Ionicons} iconName="cloud-upload" label="Export Resume" color="#10B981" />
                <ActionButton iconSet={MaterialCommunityIcons} iconName="file-multiple" label="Resume Versions" color="#8B5CF6" />
                <ActionButton iconSet={MaterialCommunityIcons} iconName="file-eye" label="Preview Resume" color="#06B6D4" />
            </Section>


            <Section title="AI Enhancements">
                <ActionButton iconSet={Ionicons} iconName="star" label="Resume Scoring" color="#7C3AED" />
                <ActionButton iconSet={Ionicons} iconName="key" label="Keyword Optimization" color="#06B6D4" />
                <ActionButton iconSet={Ionicons} iconName="target" label="Tailor to Job" color="#F43F5E" />
                <ActionButton iconSet={Ionicons} iconName="checkmark-circle" label="Grammar Check" color="#22C55E" />
                <ActionButton iconSet={Ionicons} iconName="bulb" label="AI Summary" color="#F59E0B" />
                <ActionButton iconSet={Ionicons} iconName="analytics" label="Skill Gap Analysis" color="#10B981" />
            </Section>

            <Section title="Career Tools">
                <ActionButton iconSet={Ionicons} iconName="document" label="Cover Letter" color="#2563EB" />
                <ActionButton iconSet={Ionicons} iconName="pin" label="Job Matcher" color="#FB923C" />
                <ActionButton iconSet={Ionicons} iconName="mic" label="Interview Prep" color="#9333EA" />
                <ActionButton iconSet={Ionicons} iconName="link" label="LinkedIn Sync" color="#06B6D4" />
                <ActionButton iconSet={Ionicons} iconName="stats-chart" label="Analytics" color="#84CC16" />
            </Section>

            <Section title="Personalization">
                <ActionButton iconSet={Ionicons} iconName="color-palette" label="Themes" color="#F59E0B" />
                <ActionButton iconSet={Ionicons} iconName="person-circle" label="Profile Photo" color="#3B82F6" />
                <ActionButton iconSet={Ionicons} iconName="bar-chart" label="Infographic Resume" color="#22C55E" />
                <ActionButton iconSet={Ionicons} iconName="moon" label="Dark Mode Templates" color="#64748B" />
            </Section>

            <Section title="Management">
                <ActionButton iconSet={Ionicons} iconName="folder" label="Version Control" color="#A78BFA" />
                <ActionButton iconSet={Ionicons} iconName="cloud" label="Cloud Sync" color="#06B6D4" />
                <ActionButton iconSet={Ionicons} iconName="qr-code" label="Quick Share" color="#F43F5E" />
                <ActionButton iconSet={Ionicons} iconName="lock-closed" label="Secure Storage" color="#8B5CF6" />
            </Section>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'white' },
    section: { marginVertical: 16, paddingHorizontal: 16 },
    sectionTitle: { color: 'black', fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    button: {
        justifyContent: "center", alignItems: 'center', padding: 12, borderRadius: 10,
        width: width * 0.295,
        height: height * 0.14,
        elevation: 10
    },
    label: { color: '#fff', fontSize: 15, paddingTop: 3, fontWeight: 'bold', marginHorizontal: 5 },
});
