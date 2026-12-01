import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";
import { addContact, deleteContact, getContacts, type Contact } from "@/services/api";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { ContactRow } from "@/components/ContactRow";
import { MAX_CONTACTS } from "@/constants";
import { Colors } from "@/theme/colors";
import { Spacing } from "@/theme/spacing";

const INDIAN_MOBILE = /^[6-9]\d{9}$/;

export default function ContactsScreen() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === "dark" ? "dark" : "light"];
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      setContacts(await getContacts());
    } catch (error) {
      Alert.alert("Error", String((error as Error).message));
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!name.trim()) return;
    const nationalNumber = phone.replace(/\D/g, "");
    if (!INDIAN_MOBILE.test(nationalNumber)) {
      Alert.alert("Invalid phone", "Enter a 10-digit Indian mobile number.");
      return;
    }
    if (contacts.length >= MAX_CONTACTS) {
      Alert.alert("Limit reached", `Maximum ${MAX_CONTACTS} contacts`);
      return;
    }
    setLoading(true);
    try {
      const contact = await addContact(name.trim(), `+91${nationalNumber}`);
      setContacts([...contacts, contact]);
      setName("");
      setPhone("");
    } catch (error) {
      Alert.alert("Error", String((error as Error).message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setLoading(true);
    try {
      await deleteContact(id);
      setContacts(contacts.filter((contact) => contact.id !== id));
    } catch (error) {
      Alert.alert("Error", String((error as Error).message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.heading}>
          <View style={[styles.logoBadge, { backgroundColor: colors.card }]}>
            <SymbolView name={{ ios: "person.2.fill", android: "people", web: "people" }} tintColor={colors.primary} size={22} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Contacts</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{contacts.length} / {MAX_CONTACTS} emergency contacts</Text>
        </View>

        {contacts.length === 0 ? (
          <Card style={styles.emptyCard}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.blueTint }]}>
              <SymbolView name={{ ios: "person.2.fill", android: "people", web: "people" }} tintColor={colors.primary} size={24} />
            </View>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No emergency contacts yet.</Text>
            <Text style={[styles.emptyHint, { color: colors.textSecondary }]}>Add trusted people who will be alerted in an emergency.</Text>
          </Card>
        ) : (
          <Card style={styles.listCard}>
            {contacts.map((contact, index) => (
              <ContactRow key={contact.id} name={contact.name} phone={contact.phone} onDelete={() => handleDelete(contact.id)} last={index === contacts.length - 1} />
            ))}
          </Card>
        )}

        {contacts.length < MAX_CONTACTS && (
          <Button onPress={() => setShowForm((visible) => !visible)} style={styles.addButton}>
            {showForm ? "Close form" : "Add contact"}
          </Button>
        )}

        {showForm && contacts.length < MAX_CONTACTS && (
          <Card style={styles.formCard}>
            <Text style={[styles.formTitle, { color: colors.text }]}>New contact</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.text }]}
              placeholder="Name"
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <View style={[styles.phoneField, { backgroundColor: colors.muted }]}>
              <Text style={[styles.countryCode, { color: colors.text }]}>+91</Text>
              <TextInput
                style={[styles.phoneInput, { color: colors.text }]}
                placeholder="10-digit mobile number"
                placeholderTextColor={colors.textSecondary}
                value={phone}
                onChangeText={(text) => setPhone(text.replace(/\D/g, "").slice(0, 10))}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>
            <Text style={[styles.phoneHint, { color: colors.textSecondary }]}>We&apos;ll add +91 when saving.</Text>
            <Button onPress={handleAdd} disabled={loading} style={styles.addButton}>
              {loading ? "Saving…" : "Save contact"}
            </Button>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { padding: Spacing.screen, gap: Spacing.section },
  heading: { gap: 10 },
  logoBadge: { width: 44, height: 44, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 26, fontWeight: "800", letterSpacing: -1 },
  subtitle: { fontSize: 14, lineHeight: 20 },
  listCard: { marginBottom: Spacing.four },
  emptyCard: { minHeight: 200, alignItems: "center", justifyContent: "center", gap: 14, paddingHorizontal: 20, marginBottom: Spacing.four },
  emptyIcon: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 15, fontWeight: "700" },
  emptyHint: { fontSize: 13, textAlign: "center" },
  addButton: { width: "100%", height: 56, marginTop: Spacing.four },
  formCard: { gap: 18, paddingVertical: 16 },
  formTitle: { fontSize: 15, fontWeight: "700", marginBottom: Spacing.four },
  input: { height: 56, borderRadius: 14, paddingHorizontal: 20, fontSize: 15, marginBottom: Spacing.four, borderWidth: 1, borderColor: "transparent" },
  phoneField: { height: 56, borderRadius: 14, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderColor: "transparent", marginBottom: Spacing.four },
  countryCode: { fontSize: 15, fontWeight: "700" },
  phoneInput: { flex: 1, height: 56, fontSize: 15, paddingHorizontal: 16 },
  phoneHint: { fontSize: 12, marginBottom: Spacing.three },
});
