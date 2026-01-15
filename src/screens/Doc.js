// DocumentScreen.js
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'
import Feather from 'react-native-vector-icons/Feather';

const { width,height } = Dimensions.get('window');

// Layout constants for 3-column grid
const SIDE_PADDING = 16;
const COL_GAP = 10;
const ITEM_WIDTH = (width - SIDE_PADDING * 2 - COL_GAP * 2) / 3;

const ActionButton = ({ color, iconSet: IconSet, iconName, label, onPress }) => (
  <TouchableOpacity
    style={[styles.actionButton, { backgroundColor: 'white' }]}
    onPress={onPress}
    activeOpacity={0.9}
  >
    <View style={styles.actionContent}>
      <IconSet name={iconName} size={55} color={color} />
      <Text style={styles.actionLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  </TouchableOpacity>
);

export default function DocumentScreen() {
  const [query, setQuery] = useState('');
  const matches = useMemo(() => query.trim().toLowerCase(), [query]);
  const filter = (label) => label.toLowerCase().includes(matches);

  return (
    <View style={styles.container}>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Search */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={25} color="#157df4ff" />
          <TextInput
            placeholder="Search tools...."
            placeholderTextColor="#157df4ff"
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
          />
        </View>

        {/* PDF Tools */}
        <Section title="PDF tools" accent="#F43F5E">
          {filter('Create PDF') && (
            <ActionButton color="#EF4444" iconSet={Ionicons} iconName="add-circle" label="Create PDF" onPress={() => {}} />
          )}
          {filter('Convert to PDF') && (
            <ActionButton color="#7C3AED" iconSet={MaterialCommunityIcons} iconName="swap-horizontal" label="JPG to PDF" onPress={() => {}} />
          )}
          {filter('Edit PDF') && (
            <ActionButton color="#3B82F6" iconSet={Feather} iconName="edit-3" label="Edit PDF" onPress={() => {}} />
          )}
          {filter('Annotate PDF') && (
            <ActionButton color="#F59E0B" iconSet={Feather} iconName="message-square" label="Annotate PDF" onPress={() => {}} />
          )}
          {filter('Merge PDFs') && (
            <ActionButton color="#14B8A6" iconSet={MaterialCommunityIcons} iconName="file-multiple" label="Merge PDFs" onPress={() => {}} />
          )}
          {filter('Split PDF') && (
            <ActionButton color="#22C55E" iconSet={MaterialIcons} iconName="call-split" label="Split PDF" onPress={() => {}} />
          )}
          {filter('Reorder Pages') && (
            <ActionButton color="#FB923C" iconSet={Feather} iconName="shuffle" label="Reorder pages" onPress={() => {}} />
          )}
          {filter('Extract Pages') && (
            <ActionButton color="#84CC16" iconSet={Feather} iconName="download" label="Extract pages" onPress={() => {}} />
          )}
          {filter('Encrypt PDF') && (
            <ActionButton color="#8B5CF6" iconSet={Ionicons} iconName="lock-closed" label="Encrypt PDF" onPress={() => {}} />
          )}
          {filter('Add Signature') && (
            <ActionButton color="#A3E635" iconSet={MaterialCommunityIcons} iconName="signature" label="Add signature" onPress={() => {}} />
          )}
          {filter('Watermark') && (
            <ActionButton color="#06B6D4" iconSet={MaterialCommunityIcons} iconName="watermark" label="Watermark" onPress={() => {}} />
          )}
          {filter('Rotate PDF') && (
            <ActionButton color="#F43F5E" iconSet={MaterialCommunityIcons} iconName="rotate-right" label="Rotate PDF" onPress={() => {}} />
          )}
          {filter('Unlock PDF') && (
            <ActionButton color="#0EA5E9" iconSet={Ionicons} iconName="lock-open" label="Unlock PDF" onPress={() => {}} />
          )}
          {filter('Page Numbering') && (
            <ActionButton color="#10B981" iconSet={MaterialCommunityIcons} iconName="format-list-numbered" label="Page numbering" onPress={() => {}} />
          )}
          {filter('Organize PDF') && (
            <ActionButton color="#64748B" iconSet={MaterialCommunityIcons} iconName="file-cog" label="Organize PDF" onPress={() => {}} />
          )}
        </Section>

        {/* Word Tools */}
        <Section title="Word tools" accent="#3B82F6">
          {filter('Create Word') && (
            <ActionButton color="#2563EB" iconSet={MaterialCommunityIcons} iconName="file-word" label="Create Word" onPress={() => {}} />
          )}
          {filter('Edit Word') && (
            <ActionButton color="#7C3AED" iconSet={Feather} iconName="edit" label="Edit Word" onPress={() => {}} />
          )}
          {filter('Convert Word to PDF') && (
            <ActionButton color="#EF4444" iconSet={MaterialCommunityIcons} iconName="swap-horizontal" label="Word → PDF" onPress={() => {}} />
          )}
          {filter('Translate Word') && (
            <ActionButton color="#06B6D4" iconSet={MaterialCommunityIcons} iconName="translate" label="Translate Word" onPress={() => {}} />
          )}
          {filter('Summarize Word') && (
            <ActionButton color="#F59E0B" iconSet={Feather} iconName="file-text" label="Summarize Word" onPress={() => {}} />
          )}
          {filter('Encrypt Word') && (
            <ActionButton color="#8B5CF6" iconSet={Ionicons} iconName="lock-closed" label="Encrypt Word" onPress={() => {}} />
          )}
        </Section>

        {/* Excel Tools */}
        <Section title="Excel tools" accent="#22C55E">
          {filter('Create Excel') && (
            <ActionButton color="#22C55E" iconSet={MaterialCommunityIcons} iconName="file-excel" label="Create Excel" onPress={() => {}} />
          )}
          {filter('Edit Excel') && (
            <ActionButton color="#F59E0B" iconSet={Feather} iconName="edit-2" label="Edit Excel" onPress={() => {}} />
          )}
          {filter('Convert Excel to PDF') && (
            <ActionButton color="#2563EB" iconSet={MaterialCommunityIcons} iconName="swap-horizontal" label="Excel → PDF" onPress={() => {}} />
          )}
          {filter('Data Visualization') && (
            <ActionButton color="#06B6D4" iconSet={MaterialCommunityIcons} iconName="chart-bar" label="Data visualization" onPress={() => {}} />
          )}
          {filter('Import CSV') && (
            <ActionButton color="#A3E635" iconSet={MaterialCommunityIcons} iconName="file-delimited" label="Import CSV" onPress={() => {}} />
          )}
          {filter('Encrypt Excel') && (
            <ActionButton color="#0EA5E9" iconSet={Ionicons} iconName="lock-closed" label="Encrypt Excel" onPress={() => {}} />
          )}
        </Section>

        {/* Image Tools */}
        <Section title="Image tools (JPG/PNG)" accent="#A78BFA">
          {filter('View Image') && (
            <ActionButton color="#9333EA" iconSet={Ionicons} iconName="image" label="View image" onPress={() => {}} />
          )}
          {filter('Edit Image') && (
            <ActionButton color="#F59E0B" iconSet={MaterialCommunityIcons} iconName="image-edit" label="Edit image" onPress={() => {}} />
          )}
          {filter('Image to PDF') && (
            <ActionButton color="#EF4444" iconSet={MaterialCommunityIcons} iconName="file-pdf-box" label="Image → PDF" onPress={() => {}} />
          )}
          {filter('OCR Image') && (
            <ActionButton color="#06B6D4" iconSet={MaterialCommunityIcons} iconName="ocr" label="OCR image" onPress={() => {}} />
          )}
          {filter('Annotate Image') && (
            <ActionButton color="#7C3AED" iconSet={Feather} iconName="edit" label="Annotate image" onPress={() => {}} />
          )}
          {filter('Compress Image') && (
            <ActionButton color="#22C55E" iconSet={MaterialCommunityIcons} iconName="image-filter-center-focus" label="Compress image" onPress={() => {}} />
          )}
          {filter('Image to Word/Excel') && (
            <ActionButton color="#0EA5E9" iconSet={MaterialCommunityIcons} iconName="swap-horizontal" label="Image → Word/Excel" onPress={() => {}} />
          )}
        </Section>

      </ScrollView>
    </View>
  );
}

const Section = ({ title, accent, children }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <View style={[styles.sectionDot, { backgroundColor: accent }]} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
    <View style={styles.gridContainer}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },


  scrollContent: { paddingHorizontal: SIDE_PADDING, paddingTop: 12, paddingBottom: 10 },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(235, 236, 239, 0.6)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 2,
    marginBottom: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(222, 217, 217, 0.9)'
  },
  searchInput: {
    flex: 1,
    color: 'black',
    fontSize: 15,
  },

  section: {
    marginTop: 13,
    paddingTop: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 10,
  },
  sectionTitle: {
    color: 'black',
    fontSize: 22,
    fontWeight: 'bold',
  },

  // Grid layout (3 columns)
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  actionButton: {
    width: ITEM_WIDTH,
    height:height*0.13,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 10,
    marginBottom: COL_GAP,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
    justifyContent:'center'
  },
  actionContent: {
  flexDirection: 'column',   // stack vertically
  alignItems: 'center',      // center horizontally
  justifyContent: 'center',  // center vertically inside the button
  flex: 1,
},

  actionLabel: {
    color: 'black',
    fontSize: 15,
    fontWeight: 'bold',
    flexShrink: 1,
    paddingTop:4
  },
});
