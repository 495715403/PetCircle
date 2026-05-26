import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

const PRIVACY = `Privacy Policy

Last updated: 2026-05-01

1. Information We Collect
We collect information you provide when creating an account, such as your nickname, avatar, and contact details. We also collect pet-related data you choose to share.

2. How We Use Information
Your information is used to provide and improve PetCircle services, including matching pet owners, facilitating pet transfers, and enabling community features.

3. Data Sharing
We do not sell your personal data. Profile information is shared according to your visibility settings (Public, Friends Only, or Private).

4. Data Security
We implement appropriate security measures to protect your information. However, no method of electronic storage is 100% secure.

5. Contact Us
If you have questions about this policy, please contact us through the Feedback feature in the app.`;

const TERMS = `Terms of Service

1. Acceptance of Terms
By using PetCircle, you agree to these terms. If you do not agree, please do not use the service.

2. User Conduct
You agree to use PetCircle responsibly. Harassment, spam, and illegal activities are prohibited.

3. Content
You retain ownership of content you post. By posting, you grant PetCircle a license to display and distribute your content within the platform.

4. Account Termination
We reserve the right to suspend or terminate accounts that violate these terms.

5. Limitation of Liability
PetCircle is provided "as is" without warranties of any kind.

6. Changes to Terms
We may update these terms from time to time. Continued use constitutes acceptance of changes.`;

export default function LegalScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <Text style={styles.title}>Privacy Policy</Text>
      <Text style={styles.body}>{PRIVACY}</Text>
      <View style={styles.divider} />
      <Text style={styles.title}>Terms of Service</Text>
      <Text style={styles.body}>{TERMS}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  body: { fontSize: 14, color: '#555', lineHeight: 22 },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 24 },
});
