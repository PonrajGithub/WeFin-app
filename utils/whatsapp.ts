import { Linking, Alert } from 'react-native';

export const sendWhatsAppMessage = async (phone: string, text: string) => {
  // Format phone (assuming India +91 for this specific localization request, but should be dynamic)
  const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
  const url = `whatsapp://send?phone=${formattedPhone}&text=${encodeURIComponent(text)}`;
  
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Error', 'WhatsApp is not installed on this device.');
    }
  } catch (err) {
    Alert.alert('Error', 'Could not open WhatsApp.');
  }
};

export const generatePaymentReceiptMessage = (name: string, paidAmount: number, balance: number, lang: 'en' | 'ta' = 'en') => {
  if (lang === 'ta') {
    return `வணக்கம் ${name},\n\nஉங்கள் கடன் கணக்கில் ரூ.${paidAmount} வரவு வைக்கப்பட்டுள்ளது.\nமீதமுள்ள தொகை: ரூ.${balance}.\n\nநன்றி!`;
  }
  return `Hello ${name},\n\nWe have received your payment of Rs.${paidAmount}.\nRemaining balance: Rs.${balance}.\n\nThank you!`;
};

export const generateReminderMessage = (name: string, dueAmount: number, lang: 'en' | 'ta' = 'en') => {
  if (lang === 'ta') {
    return `வணக்கம் ${name},\n\nஇந்த வாரத்திற்கான கடன் தவணை ரூ.${dueAmount} ஆக செலுத்தவும்.\n\nநன்றி!`;
  }
  return `Hello ${name},\n\nPlease pay your weekly loan due of Rs.${dueAmount}.\n\nThank you!`;
};
