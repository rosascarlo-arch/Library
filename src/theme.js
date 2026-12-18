import { Platform } from 'react-native';
// Palette from the reference design: warm paper, charcoal ink, deep olive.
export const C = {
  navy: '#1F2420',   // ink: primary buttons, strong text
  navy2: '#3F4B3B',  // deep olive: banners
  navy3: '#6B7A62',  // sage
  brass: '#B08D57',  // small warm accent
  paper: '#F5F2EC', card: '#FFFFFF', ink: '#23251F', muted: '#8A867C', line: '#E4DFD3',
  red: '#A63D32', green: '#4F6B45', white: '#FFFFFF',
};
export const COVERS = ['#3F4B3B', '#5A4A3F', '#33465A', '#6B4B5A', '#7A6A4F', '#2F3E46'];
export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' });
export const LOAN_DAYS = 7;          // loan length in days
export const PENALTY_PER_DAY = 5;    // PHP per day late
