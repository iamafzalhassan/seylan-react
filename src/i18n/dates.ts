import { toDate } from "@/domain/day";

import type { Language } from "./message";

const MONTHS: Names = { en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], si: ["ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි", "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්"], ta: ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"] };

const SHORT_MONTHS: Names = { en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"], si: ["ජන", "පෙබ", "මාර්", "අප්‍රේ", "මැයි", "ජූනි", "ජූලි", "අගෝ", "සැප්", "ඔක්", "නොවැ", "දෙසැ"], ta: ["ஜன", "பிப்", "மார்ச்", "ஏப்", "மே", "ஜூன்", "ஜூலை", "ஆக", "செப்", "அக்", "நவ", "டிச"] };

const SHORT_WEEKDAYS: Names = { en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"], si: ["සඳු", "අඟ", "බදා", "බ්‍රහ", "සිකු", "සෙන", "ඉරි"], ta: ["திங்", "செவ்", "புத", "வியா", "வெள்", "சனி", "ஞாயி"] };

const WEEKDAYS: Names = { en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], si: ["ඉරිදා", "සඳුදා", "අඟහරුවාදා", "බදාදා", "බ්‍රහස්පතින්දා", "සිකුරාදා", "සෙනසුරාදා"], ta: ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"] };

type Names = Readonly<Record<Language, readonly string[]>>;

export const formatDay = (day: string, language: Language): string => inOrder(language, "", dayNumber(day), monthOf(day, language === "en" ? SHORT_MONTHS.en : MONTHS[language]), yearOf(day));

export const formatFullDay = (day: string, language: Language): string => inOrder(language, WEEKDAYS[language][toDate(day).getDay()] ?? "", dayNumber(day), monthOf(day, MONTHS[language]), yearOf(day));

export const formatLongDay = (day: string, language: Language): string => inOrder(language, "", dayNumber(day), monthOf(day, MONTHS[language]), yearOf(day));

const dayNumber = (day: string): string => String(toDate(day).getDate());

export const formatMonth = (day: string, language: Language): string => inOrder(language, "", "", monthOf(day, MONTHS[language]), yearOf(day));

const inOrder = (language: Language, weekday: string, date: string, month: string, year: string): string => (language === "si" ? [year, month, date, weekday] : [weekday, date, month, year]).filter(Boolean).join(" ");

const monthOf = (day: string, names: readonly string[]): string => names[toDate(day).getMonth()] ?? "";

export const monthNames = (language: Language): readonly string[] => SHORT_MONTHS[language];

export const weekdayNames = (language: Language): readonly string[] => SHORT_WEEKDAYS[language];

export const yearOf = (day: string): string => day.slice(0, 4);
