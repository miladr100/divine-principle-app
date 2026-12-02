import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getBookNode, nodeLabel } from '../data/bookCatalog';
import { StudyEntry, listStudyEntries } from '../db/database';
import { RootStackParamList } from '../navigation/types';
import { usePalette } from '../theme/palette';

type Kind = 'highlights' | 'bookmarks' | 'notes';
type Nav = NativeStackNavigationProp<RootStackParamList>;

const KINDS: { key: Kind; label: string; empty: string }[] = [
  { key: 'highlights', label: 'Destaques', empty: 'Nenhum destaque ainda.' },
  { key: 'bookmarks', label: 'Salvos', empty: 'Nenhum trecho salvo ainda.' },
  { key: 'notes', label: 'Notas', empty: 'Nenhuma nota ainda.' }
];

function formatWhen(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-BR');
}

export function StudyScreen() {
  const colors = usePalette();
  const navigation = useNavigation<Nav>();
  const [open, setOpen] = useState<Kind | null>(null);
  const [entries, setEntries] = useState<Record<Kind, StudyEntry[]>>({ highlights: [], bookmarks: [], notes: [] });

  const load = useCallback(async () => {
    const [highlights, bookmarks, notes] = await Promise.all([
      listStudyEntries('highlights'),
      listStudyEntries('bookmarks'),
      listStudyEntries('notes')
    ]);
    setEntries({ highlights, bookmarks, notes });
  }, []);

  useFocusEffect(useCallback(() => {
    load().catch(console.error);
  }, [load]));

  const openEntry = (entry: StudyEntry) => {
    navigation.navigate('Reader', { sectionId: entry.sectionId, paragraphId: entry.paragraphId });
  };

  const visible = open ? entries[open] : [];
  const empty = KINDS.find((kind) => kind.key === open)?.empty;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.content}>
      <Text style={[styles.heading, { color: colors.text }]}>Meu Estudo</Text>
      {KINDS.map((kind) => {
        const selected = open === kind.key;
        return (
          <TouchableOpacity
            key={kind.key}
            style={[styles.card, { backgroundColor: selected ? colors.read : colors.surface, borderColor: colors.border }]}
            onPress={() => setOpen(selected ? null : kind.key)}
            accessibilityLabel={kind.label}
          >
            <Text style={[styles.title, { color: colors.accent }]}>{kind.label}</Text>
            <Text style={[styles.num, { color: colors.text }]}>{entries[kind.key].length}</Text>
          </TouchableOpacity>
        );
      })}
      {open && visible.length === 0 ? <Text style={[styles.hint, { color: colors.muted }]}>{empty}</Text> : null}
      {open ? visible.map((entry) => {
        const node = getBookNode(entry.sectionId);
        return (
          <TouchableOpacity key={entry.id} style={[styles.item, { borderBottomColor: colors.line }]} onPress={() => openEntry(entry)}>
            <Text style={[styles.itemTitle, { color: colors.accent }]}>{node ? nodeLabel(node) : 'Trecho'}</Text>
            <Text style={[styles.meta, { color: colors.muted }]}>{formatWhen(entry.createdAt)}</Text>
            {entry.selectedText ? <Text style={[styles.body, { color: colors.text }]} numberOfLines={3}>{entry.selectedText}</Text> : null}
            {entry.noteText ? <Text style={[styles.note, { color: colors.text }]}>{entry.noteText}</Text> : null}
          </TouchableOpacity>
        );
      }) : (
        <Text style={[styles.hint, { color: colors.muted }]}>Toque em Destaques, Salvos ou Notas para ver o que você guardou.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, paddingBottom: 32 },
  heading: { fontSize: 28, fontWeight: '800', marginBottom: 12 },
  card: { borderRadius: 16, borderWidth: 1, padding: 18, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '700' },
  num: { fontSize: 22, fontWeight: '800' },
  hint: { lineHeight: 22, marginTop: 8 },
  item: { paddingVertical: 14, borderBottomWidth: 1 },
  itemTitle: { fontSize: 16, fontWeight: '700' },
  meta: { marginVertical: 4 },
  body: { lineHeight: 22 },
  note: { lineHeight: 22, marginTop: 6, fontStyle: 'italic' }
});
