import { useEffect, useState, useCallback, useRef } from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAppState } from "@/state/store";
import {
  subscribe,
  getEmergencyCountdown,
  getEmergencyStatus,
  openWhatsAppAlertForContact,
  startEmergencyFlow,
  cancelEmergency,
  endEmergency,
  resetEmergency,
  type EmergencyStatus,
} from "@/services/emergency";
import { getContacts, type Contact } from "@/services/api";
import { AMBULANCE_NUMBER, EMERGENCY_NUMBER } from "@/constants";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Colors } from "@/theme/colors";
import { Spacing } from "@/theme/spacing";
import { useTheme } from "@/state/theme";

export default function EmergencyScreen() {
  const { dispatch } = useAppState();
  const { resolved } = useTheme();
  const colors = Colors[resolved];
  const [status, setStatus] = useState<EmergencyStatus>("idle");
  const [seconds, setSeconds] = useState(0);
  const [emergencyId, setEmergencyId] = useState<string | null>(null);
  const [trackUrl, setTrackUrl] = useState<string | null>(null);
  const [contacts, setContacts] = useState<{ name: string; phone: string }[]>([]);
  const unsub = useRef<(() => void) | null>(null);

  useEffect(() => {
    unsub.current = subscribe((nextStatus, data) => {
      setStatus(nextStatus);
      setSeconds(getEmergencyCountdown());
      setEmergencyId(data.emergencyId);
      setTrackUrl(data.trackUrl);
    });
    startEmergencyFlow("sos");
    return () => {
      unsub.current?.();
      if (getEmergencyStatus() === "active") {
        endEmergency();
      }
      resetEmergency();
    };
  }, []);

  useEffect(() => {
    if (status === "active" || status === "countdown") {
      getContacts().then((items) => {
        setContacts((items ?? []).map((contact: Contact) => ({ name: contact.name, phone: contact.phone })));
      });
    }
  }, [status]);

  const handleCancel = useCallback(() => {
    cancelEmergency();
    dispatch({ type: "setStatus", status: "idle" });
    router.back();
  }, [dispatch]);

  const handleSafe = useCallback(() => {
    endEmergency();
    dispatch({ type: "setStatus", status: "ended" });
    router.back();
  }, [dispatch]);

  const handleCall = () => Linking.openURL(`tel:${EMERGENCY_NUMBER}`);
  const handleAmbulanceCall = () => Linking.openURL(`tel:${AMBULANCE_NUMBER}`);
  const isCountdown = status === "countdown";
  const isActive = status === "active";
  const isEnded = status === "ended";

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={resolved === "dark" ? "light" : "dark"} hidden={false} />
      <ScrollView contentContainerStyle={styles.content}>
        {isCountdown ? (
          <View style={styles.countdownContent}>
            <View style={[styles.countdownBadge, { backgroundColor: colors.redTint }]}>
              <Text style={[styles.badgeText, { color: colors.danger }]}>EMERGENCY ALERT</Text>
            </View>
            <View style={styles.circleWrap}>
              <View style={[styles.circleFill, { borderColor: colors.danger }]} />
              <Text style={[styles.countdown, { color: colors.text }]}>{seconds}</Text>
              <Text style={[styles.countdownUnit, { color: colors.textSecondary }]}>seconds</Text>
            </View>
            <Text style={[styles.countdownTitle, { color: colors.text }]}>Alerting your contacts</Text>
            <Text style={[styles.countdownSubtitle, { color: colors.textSecondary }]}>We heard "help me". Tap Cancel if this was a mistake.</Text>
            <Button variant="outline" onPress={handleCancel} style={styles.cancelButton} textStyle={styles.cancelText}>Cancel</Button>
            <Button variant="danger" onPress={() => {}} disabled style={styles.sendNowButton} textStyle={styles.sendNowText}>Send now</Button>
          </View>
        ) : isEnded ? (
          <View style={styles.activeContent}>
            <View style={styles.badgeWrap}>
              <Text style={styles.eyebrow}>EMERGENCY ENDED</Text>
            </View>
            <Text style={[styles.activeTitle, { color: colors.text }]}>You&apos;re safe now.</Text>
            <Text style={[styles.activeSubtitle, { color: colors.textSecondary }]}>Your contacts have been notified that the emergency has ended.</Text>
            <Button onPress={() => router.back()} style={styles.actionButton}>Back to Home</Button>
          </View>
        ) : (
          <View style={styles.activeContent}>
            <View style={styles.badgeWrap}>
              <Text style={styles.eyebrow}>EMERGENCY ACTIVE</Text>
            </View>
            <Text style={[styles.activeTitle, { color: colors.text }]}>We&apos;re alerting your contacts</Text>
            <Card style={[styles.activeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.checkTitle, { color: colors.textSecondary }]}>SMS alerts</Text>
              {contacts.map((contact) => (
                <View key={`sms-${contact.phone}`} style={styles.checkRow}>
                  <Text style={[styles.checkLabel, { color: colors.textSecondary }]}>SMS to {contact.name}</Text>
                  <Text style={[styles.checkStatus, { color: colors.text }]}>Sent</Text>
                </View>
              ))}
              <View style={styles.checkRow}>
                <Text style={[styles.checkLabel, { color: colors.textSecondary }]}>WhatsApp alert</Text>
                <Text style={[styles.checkStatus, { color: colors.text }]}>Sent</Text>
              </View>
              <View style={styles.checkRow}>
                <Text style={[styles.checkLabel, { color: colors.textSecondary }]}>App notifications</Text>
                <Text style={[styles.checkStatus, { color: colors.text }]}>Sent</Text>
              </View>
              <View style={styles.checkRow}>
                <Text style={[styles.checkLabel, { color: colors.textSecondary }]}>Calling Contact 1</Text>
                <Text style={[styles.checkStatus, { color: colors.textSecondary }]}>In progress</Text>
              </View>
              <View style={[styles.locationCard, { backgroundColor: colors.muted }]}>
                <Text style={[styles.locationTitle, { color: colors.textSecondary }]}>Sharing live location</Text>
                <Text style={[styles.locationSub, { color: colors.textSecondary }]}>Updates every few seconds, even with your screen locked</Text>
              </View>
            </Card>
            {trackUrl && (
              <View style={styles.contactsWrap}>
                {contacts.map((contact) => (
                  <View key={contact.phone} style={[styles.contactAction, { borderTopColor: colors.border }]}>
                    <View style={styles.contactInfo}>
                      <Text style={[styles.contactName, { color: colors.text }]}>{contact.name}</Text>
                      <Text style={[styles.contactPhone, { color: colors.textSecondary }]}>{contact.phone}</Text>
                    </View>
                    <Button
                      onPress={() => openWhatsAppAlertForContact(contact.phone, trackUrl)}
                      style={styles.whatsAppButton}
                      textStyle={styles.whatsAppButtonText}
                    >
                      WhatsApp
                    </Button>
                  </View>
                ))}
              </View>
            )}
            {contacts.length === 0 && <Text style={[styles.noContacts, { color: colors.textSecondary }]}>No emergency contacts added.</Text>}
            <Button onPress={handleCall} style={styles.actionButton}>Call {EMERGENCY_NUMBER}</Button>
            <Button onPress={handleAmbulanceCall} style={styles.actionButton}>Call Ambulance ({AMBULANCE_NUMBER})</Button>
            <Button variant="outline" onPress={handleSafe} style={styles.safeButton}>I&apos;m safe</Button>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { flexGrow: 1, padding: 20, gap: 20 },
  countdownContent: { alignItems: "center", gap: 16 },
  countdownBadge: { backgroundColor: "rgba(244, 63, 94, 0.15)", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, alignSelf: "center" },
  badgeText: { color: "#F43F5E", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  circleWrap: { position: "relative", width: 200, height: 240, marginBottom: 20 },
  circleFill: { width: 200, height: 200, borderRadius: 100, borderWidth: 8, borderColor: "#F43F5E", borderStyle: "solid" },
  countdown: { color: "#FFFFFF", fontSize: 80, fontWeight: "800", position: "absolute", top: 50, left: 0, right: 0, textAlign: "center" },
  countdownUnit: { position: "absolute", top: 135, left: 0, right: 0, textAlign: "center", color: "#94A3B8", fontSize: 13 },
  countdownTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "700", marginTop: 14 },
  countdownSubtitle: { color: "#94A3B8", fontSize: 14, textAlign: "center", lineHeight: 20 },
  cancelButton: { width: "100%", height: 56, marginTop: 30, backgroundColor: "#FFFFFF", borderColor: "#FFFFFF", borderRadius: 16 },
  cancelText: { color: "#EF4444", fontWeight: "800", fontSize: 16 },
  sendNowButton: { width: "100%", height: 56, marginTop: 10, backgroundColor: "#F43F5E", borderRadius: 16, opacity: 1 },
  sendNowText: { color: "#FFFFFF" },
  activeContent: { gap: 16 },
  badgeWrap: { alignSelf: "center" },
  eyebrow: { color: "#F43F5E", fontSize: 11, fontWeight: "800", letterSpacing: 1.4 },
  activeTitle: { color: "#FFFFFF", fontSize: 24, fontWeight: "800" },
  activeSubtitle: { color: "#94A3B8", fontSize: 14, lineHeight: 20 },
  activeCard: { backgroundColor: "#11142B", borderColor: "#1E293B", gap: 10 },
  checkTitle: { fontSize: 13, fontWeight: "700", marginBottom: 6 },
  checkRow: { flexDirection: "row", justifyContent: "space-between", gap: 8, paddingVertical: 6 },
  checkLabel: { flex: 1, fontSize: 13 },
  checkStatus: { fontSize: 13, fontWeight: "700" },
  locationCard: { marginTop: 4, padding: 12, backgroundColor: "rgba(30, 41, 59, 0.5)", borderRadius: 12 },
  locationTitle: { fontSize: 13, fontWeight: "700", marginBottom: 2 },
  locationSub: { fontSize: 12, lineHeight: 16 },
  contactsWrap: { gap: 8 },
  contactAction: { minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, borderTopWidth: 1, borderTopColor: "#1E293B", paddingTop: 10 },
  contactInfo: { flex: 1, gap: 2 },
  contactName: { color: "#F8FAFC", fontSize: 14, fontWeight: "700" },
  contactPhone: { color: "#94A3B8", fontSize: 12 },
  whatsAppButton: { width: 112, height: 44, minHeight: 44, flexShrink: 0, paddingHorizontal: 8, paddingVertical: 0 },
  whatsAppButtonText: { fontSize: 13 },
  noContacts: { color: "#94A3B8", fontSize: 13 },
  actionButton: { width: "100%", height: 52, backgroundColor: "#F43F5E", borderRadius: 14 },
  safeButton: { width: "100%", height: 52, borderRadius: 14, backgroundColor: "#10B981", borderColor: "#10B981" },
});
