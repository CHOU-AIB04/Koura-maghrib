import type { Club } from '../types';

export const clubs: Club[] = [
  // Morocco
  { id: 'raja', name: 'Raja Club Athletic', name_ar: 'الرجاء الرياضي', country: 'MA', badge: '🟢', colors: ['#006633', '#FFFFFF'], founded: 1949 },
  { id: 'wydad', name: 'Wydad Athletic Club', name_ar: 'الوداد الرياضي', country: 'MA', badge: '🔴', colors: ['#CC0000', '#FFFFFF'], founded: 1937 },
  { id: 'far', name: 'Forces Armées Royales', name_ar: 'الجيش الملكي', country: 'MA', badge: '🟤', colors: ['#8B0000', '#FFFFFF'], founded: 1958 },
  { id: 'mas', name: 'Moghreb Atlético de Tetouan', name_ar: 'المغرب التطواني', country: 'MA', badge: '🔵', colors: ['#0000CC', '#FFFFFF'], founded: 1922 },
  { id: 'kacm', name: 'Kawkab Marrakech', name_ar: 'كوكب مراكش', country: 'MA', badge: '🟡', colors: ['#FFD700', '#CC0000'], founded: 1947 },
  { id: 'hassania', name: 'Hassania Agadir', name_ar: 'حسنية أكادير', country: 'MA', badge: '🟠', colors: ['#FF6600', '#000000'], founded: 1946 },
  { id: 'difaa', name: 'Difaa Hassouni El Jadidi', name_ar: 'الدفاع الحسني الجديدي', country: 'MA', badge: '🔴', colors: ['#CC0000', '#000000'], founded: 1956 },
  { id: 'ittihad_tanger', name: 'Ittihad Tanger', name_ar: 'اتحاد طنجة', country: 'MA', badge: '⚫', colors: ['#000000', '#FFFFFF'], founded: 1946 },

  // Algeria
  { id: 'mca', name: 'MC Alger', name_ar: 'مولودية الجزائر', country: 'DZ', badge: '🟢', colors: ['#006633', '#FFFFFF'], founded: 1921 },
  { id: 'usm', name: 'USM Alger', name_ar: 'اتحاد العاصمة', country: 'DZ', badge: '🔴', colors: ['#CC0000', '#000000'], founded: 1937 },
  { id: 'jsk', name: 'JS Kabylie', name_ar: 'شبيبة القبائل', country: 'DZ', badge: '🟡', colors: ['#FFD700', '#000000'], founded: 1946 },
  { id: 'ess', name: 'ES Sétif', name_ar: 'اتحاد سطيف', country: 'DZ', badge: '🟠', colors: ['#FF6600', '#000000'], founded: 1958 },
  { id: 'crb', name: 'CR Belouizdad', name_ar: 'شباب بلوزداد', country: 'DZ', badge: '🔴', colors: ['#CC0000', '#FFFFFF'], founded: 1918 },
  { id: 'csConstantine', name: 'CS Constantine', name_ar: 'نادي قسنطينة', country: 'DZ', badge: '🔵', colors: ['#0000CC', '#FFFFFF'], founded: 1938 },
  { id: 'nahd', name: 'NA Hussein Dey', name_ar: 'نهضة حسين داي', country: 'DZ', badge: '⚪', colors: ['#FFFFFF', '#000000'], founded: 1946 },

  // Tunisia
  { id: 'esperance', name: 'Espérance Sportive de Tunis', name_ar: 'الترجي الرياضي التونسي', country: 'TN', badge: '🔴', colors: ['#CC0000', '#FFD700'], founded: 1919 },
  { id: 'ca', name: 'Club Africain', name_ar: 'النادي الإفريقي', country: 'TN', badge: '🔴', colors: ['#CC0000', '#FFFFFF'], founded: 1920 },
  { id: 'ess_sfax', name: 'Étoile du Sahel', name_ar: 'النجم الساحلي', country: 'TN', badge: '🔴', colors: ['#CC0000', '#FFFFFF'], founded: 1925 },
  { id: 'css', name: 'Club Sportif Sfaxien', name_ar: 'النادي الصفاقسي', country: 'TN', badge: '⚫', colors: ['#000000', '#FFFFFF'], founded: 1928 },
  { id: 'usm_tn', name: 'US Monastir', name_ar: 'الاتحاد الرياضي المنستيري', country: 'TN', badge: '🔵', colors: ['#0000CC', '#FFFFFF'], founded: 1923 },
];

export function getClubsByCountry(country: 'MA' | 'DZ' | 'TN'): Club[] {
  return clubs.filter((c) => c.country === country);
}

export function getClubById(id: string): Club | undefined {
  return clubs.find((c) => c.id === id);
}
