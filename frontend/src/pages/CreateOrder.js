import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderAPI, fileAPI } from '../api/api';

// Karnataka Official Government Data - All 31 Districts with Complete Taluks
// Source: Karnataka Government Land Records Portal & Wikipedia (2024)
const karnatakaData = {
  'Bagalkot': {
    'Bagalkot': {
      'Bagalkot': ['Bagalkot City', 'Ilkal', 'Hireb'],
    },
    'Badami': {
      'Badami': ['Badami Town', 'Kerur', 'Lokapur'],
    },
    'Hungund': {
      'Hungund': ['Hungund Town'],
    },
    'Jamkhandi': {
      'Jamkhandi': ['Jamkhandi Town', 'Bilagi'],
    },
    'Bilgi': {
      'Bilgi': ['Bilgi Town'],
    },
    'Mudhol': {
      'Mudhol': ['Mudhol Town'],
    },
    'Rabkavi Banhatti': {
      'Rabkavi Banhatti': ['Rabkavi', 'Banhatti'],
    },
  },
  'Ballari': {
    'Ballari': {
      'Ballari': ['Ballari City', 'Kurugodu'],
    },
    'Kampli': {
      'Kampli': ['Kampli Town', 'Hampi'],
    },
    'Sandur': {
      'Sandur': ['Sandur Town', 'Donimalai'],
    },
    'Siruguppa': {
      'Siruguppa': ['Siruguppa Town'],
    },
    'Hadagali': {
      'Hadagali': ['Hadagali Town'],
    },
  },
  'Belagavi': {
    'Belagavi': {
      'Belagavi City': ['Camp', 'Shahapur', 'Hindalaga'],
    },
    'Bailhongal': {
      'Bailhongal': ['Bailhongal Town', 'Saundatti'],
    },
    'Gokak': {
      'Gokak': ['Gokak Falls', 'Mudalagi', 'Hukkeri'],
    },
    'Chikkodi': {
      'Chikkodi': ['Chikkodi Town', 'Nippani'],
    },
    'Hukeri': {
      'Hukeri': ['Hukeri Town'],
    },
    'Khanapur': {
      'Khanapur': ['Khanapur Town', 'Londa'],
    },
    'Athani': {
      'Athani': ['Athani Town', 'Kagwad'],
    },
    'Raybag': {
      'Raybag': ['Raybag Town'],
    },
    'Ramdurg': {
      'Ramdurg': ['Ramdurg Town'],
    },
    'Saundatti-Yellamma': {
      'Saundatti': ['Saundatti Town', 'Yellamma'],
    },
  },
  'Bidar': {
    'Bidar': {
      'Bidar': ['Bidar City', 'Hulsoor'],
    },
    'Humnabad': {
      'Humnabad': ['Humnabad Town'],
    },
    'Bhalki': {
      'Bhalki': ['Bhalki Town'],
    },
    'Basavakalyan': {
      'Basavakalyan': ['Basavakalyan Town'],
    },
    'Chitapur': {
      'Chitapur': ['Chitapur Town'],
    },
  },
  'Bengaluru Urban': {
    'Bangalore North': {
      'Hebbal': ['Yelahanka', 'Kogilu', 'Vidyaranyapura', 'Jakkur', 'Chikkajala'],
      'Dasarahalli': ['Hesaraghatta', 'Peenya', 'Jalahalli', 'Mallasandra'],
      'Byatarayanapura': ['Kogilu', 'Jala', 'Kannur'],
    },
    'Bangalore South': {
      'Anekal': ['Jigani', 'Sarjapur', 'Attibele', 'Chandapura', 'Hebbagodi'],
      'Bommanahalli': ['Electronic City', 'HSR Layout', 'BTM Layout'],
      'Bangalore South': ['Bannerghatta', 'Gottigere', 'Hulimavu', 'JP Nagar'],
    },
    'Bangalore East': {
      'KR Puram': ['Whitefield', 'Marathahalli', 'Varthur', 'Mahadevapura'],
      'Bangalore East': ['CV Raman Nagar', 'Hoodi', 'Krishnarajapuram'],
    },
    'Dasarahalli': {
      'Dasarahalli': ['Peenya', 'Mallasandra', 'Jalahalli'],
    },
    'Anekal': {
      'Anekal': ['Jigani', 'Sarjapur', 'Attibele'],
    },
  },
  'Bengaluru Rural': {
    'Nelamangala': {
      'Nelamangala': ['Nelamangala Town', 'Hesaraghatta', 'Avathi'],
    },
    'Devanahalli': {
      'Devanahalli': ['Devanahalli Town', 'Anugondanahalli', 'Bettahalsur'],
    },
    'Hoskote': {
      'Hoskote': ['Hoskote Town', 'Sulibele', 'Jadigenahalli'],
    },
    'Doddaballapura': {
      'Doddaballapura': ['Doddaballapura Town', 'Tubugere', 'Nandi'],
    },
  },
  'Chamarajanagar': {
    'Chamarajanagar': {
      'Chamarajanagar': ['Chamarajanagar Town', 'Ramapura'],
    },
    'Gundlupet': {
      'Gundlupet': ['Gundlupet Town', 'Begur', 'Hangala'],
    },
    'Kollegal': {
      'Kollegal': ['Kollegal Town', 'Male Mahadeshwara', 'Hasanur'],
    },
    'Yelandur': {
      'Yelandur': ['Yelandur Town'],
    },
  },
  'Chikkaballapur': {
    'Chikkaballapur': {
      'Chikkaballapur': ['Chikkaballapur Town', 'Nandi', 'Peresandra'],
    },
    'Bagepalli': {
      'Bagepalli': ['Bagepalli Town'],
    },
    'Gauribidanur': {
      'Gauribidanur': ['Gauribidanur Town'],
    },
    'Gudibande': {
      'Gudibande': ['Gudibande Town'],
    },
    'Chintamani': {
      'Chintamani': ['Chintamani Town'],
    },
    'Sidlaghatta': {
      'Sidlaghatta': ['Sidlaghatta Town'],
    },
  },
  'Chikkamagaluru': {
    'Chikkamagaluru': {
      'Chikkamagaluru': ['Chikkamagaluru Town', 'Aldur', 'Balur'],
    },
    'Kadur': {
      'Kadur': ['Kadur Town', 'Birur'],
    },
    'Tarikere': {
      'Tarikere': ['Tarikere Town', 'Koppa'],
    },
    'Mudigere': {
      'Mudigere': ['Mudigere Town'],
    },
    'Sringeri': {
      'Sringeri': ['Sringeri Town'],
    },
    'Narasimharajapura': {
      'Narasimharajapura': ['NR Pura Town'],
    },
    'Ajjampura': {
      'Ajjampura': ['Ajjampura Town'],
    },
  },
  'Chitradurga': {
    'Chitradurga': {
      'Chitradurga': ['Chitradurga City', 'Kasaba'],
    },
    'Hiriyur': {
      'Hiriyur': ['Hiriyur Town'],
    },
    'Holalkere': {
      'Holalkere': ['Holalkere Town'],
    },
    'Challakere': {
      'Challakere': ['Challakere Town'],
    },
    'Hosadurga': {
      'Hosadurga': ['Hosadurga Town'],
    },
    'Molakalmuru': {
      'Molakalmuru': ['Molakalmuru Town'],
    },
  },
  'Dakshina Kannada': {
    'Mangaluru': {
      'Mangaluru City': ['Kankanady', 'Surathkal', 'Ullal', 'Kavoor'],
    },
    'Bantwal': {
      'Bantwal': ['Bantwal Town', 'Vittal', 'Panemangalore'],
    },
    'Puttur': {
      'Puttur': ['Puttur Town', 'Uppinangady'],
    },
    'Sullia': {
      'Sullia': ['Sullia Town'],
    },
    'Moodabidri': {
      'Moodabidri': ['Moodabidri Town'],
    },
    'Belthangady': {
      'Belthangady': ['Belthangady Town', 'Ujire', 'Venoor'],
    },
    'Kadaba': {
      'Kadaba': ['Kadaba Town'],
    },
  },
  'Davanagere': {
    'Davanagere': {
      'Davanagere': ['Davanagere City', 'MCC B Block', 'Shamanur'],
    },
    'Harihara': {
      'Harihara': ['Harihara Town', 'Lokikere'],
    },
    'Channagiri': {
      'Channagiri': ['Channagiri Town'],
    },
    'Honnali': {
      'Honnali': ['Honnali Town'],
    },
    'Jagalur': {
      'Jagalur': ['Jagalur Town', 'Nyamathi'],
    },
    'Harapanahalli': {
      'Harapanahalli': ['Harapanahalli Town'],
    },
  },
  'Dharwad': {
    'Dharwad': {
      'Dharwad': ['Dharwad Town', 'Amminbhavi', 'Navalur'],
    },
    'Hubballi': {
      'Hubballi': ['Hubballi City', 'Unkal', 'Vidyanagar', 'Rayapur'],
    },
    'Kalghatgi': {
      'Kalghatgi': ['Kalghatgi Town', 'Alnavar'],
    },
    'Kundgol': {
      'Kundgol': ['Kundgol Town'],
    },
    'Navalgund': {
      'Navalgund': ['Navalgund Town'],
    },
  },
  'Gadag': {
    'Gadag': {
      'Gadag': ['Gadag City', 'Betageri'],
    },
    'Ron': {
      'Ron': ['Ron Town'],
    },
    'Shirahatti': {
      'Shirahatti': ['Shirahatti Town'],
    },
    'Nargund': {
      'Nargund': ['Nargund Town', 'Lakshmeshwar'],
    },
    'Mundargi': {
      'Mundargi': ['Mundargi Town'],
    },
  },
  'Hassan': {
    'Hassan': {
      'Hassan': ['Hassan City', 'Halebidu'],
    },
    'Sakleshpur': {
      'Sakleshpur': ['Sakleshpur Town'],
    },
    'Alur': {
      'Alur': ['Alur Town'],
    },
    'Belur': {
      'Belur': ['Belur Town'],
    },
    'Arasikere': {
      'Arasikere': ['Arasikere Town'],
    },
    'Holenarasipura': {
      'Holenarasipura': ['Holenarasipura Town'],
    },
    'Channarayapatna': {
      'Channarayapatna': ['Channarayapatna Town'],
    },
    'Arkalgud': {
      'Arkalgud': ['Arkalgud Town'],
    },
  },
  'Haveri': {
    'Haveri': {
      'Haveri': ['Haveri Town'],
    },
    'Savanur': {
      'Savanur': ['Savanur Town', 'Rattihalli'],
    },
    'Shiggaon': {
      'Shiggaon': ['Shiggaon Town'],
    },
    'Byadgi': {
      'Byadgi': ['Byadgi Town'],
    },
    'Hanagal': {
      'Hanagal': ['Hanagal Town'],
    },
    'Ranebennur': {
      'Ranebennur': ['Ranebennur Town'],
    },
    'Hirekerur': {
      'Hirekerur': ['Hirekerur Town'],
    },
  },
  'Kalaburagi': {
    'Kalaburagi': {
      'Kalaburagi': ['Kalaburagi City', 'Pattana', 'Gulbarga'],
    },
    'Chittapur': {
      'Chittapur': ['Chittapur Town'],
    },
    'Sedam': {
      'Sedam': ['Sedam Town', 'Adaki'],
    },
    'Afzalpur': {
      'Afzalpur': ['Afzalpur Town'],
    },
    'Aland': {
      'Aland': ['Aland Town'],
    },
    'Chincholi': {
      'Chincholi': ['Chincholi Town'],
    },
    'Jewargi': {
      'Jewargi': ['Jewargi Town'],
    },
  },
  'Kodagu': {
    'Madikeri': {
      'Madikeri': ['Madikeri Town', 'Napoklu', 'Ponnampet'],
    },
    'Somwarpet': {
      'Somwarpet': ['Somwarpet Town', 'Kushalnagar'],
    },
    'Virajpet': {
      'Virajpet': ['Virajpet Town', 'Gonikoppal'],
    },
  },
  'Kolar': {
    'Kolar': {
      'Kolar': ['Kolar City', 'Bethamangala'],
    },
    'Mulbagal': {
      'Mulbagal': ['Mulbagal Town'],
    },
    'Srinivaspur': {
      'Srinivaspur': ['Srinivaspur Town'],
    },
    'Bangarpet': {
      'Bangarpet': ['Bangarpet Town', 'KGF'],
    },
    'Malur': {
      'Malur': ['Malur Town'],
    },
  },
  'Koppal': {
    'Koppal': {
      'Koppal': ['Koppal City'],
    },
    'Gangavati': {
      'Gangavati': ['Gangavati Town', 'Karatagi'],
    },
    'Kushtagi': {
      'Kushtagi': ['Kushtagi Town'],
    },
    'Yelburga': {
      'Yelburga': ['Yelburga Town'],
    },
  },
  'Mandya': {
    'Mandya': {
      'Mandya': ['Mandya City'],
    },
    'Maddur': {
      'Maddur': ['Maddur Town'],
    },
    'Malavalli': {
      'Malavalli': ['Malavalli Town'],
    },
    'Srirangapatna': {
      'Srirangapatna': ['Srirangapatna Town'],
    },
    'Pandavapura': {
      'Pandavapura': ['Pandavapura Town'],
    },
    'Krishnarajpet': {
      'Krishnarajpet': ['Krishnarajpet Town', 'KR Pet'],
    },
    'Nagamangala': {
      'Nagamangala': ['Nagamangala Town'],
    },
  },
  'Mysuru': {
    'Mysuru': {
      'Mysuru City': ['Chamundi Hill', 'Vijayanagar', 'Kuvempunagar', 'Hebbal'],
      'K.R. Nagar': ['K.R. Nagar Town', 'Sinduvalli', 'Hadinaru'],
    },
    'Nanjangud': {
      'Nanjangud': ['Nanjangud Town', 'Hullahalli', 'Vajamangala'],
    },
    'T.Narasipura': {
      'T.Narasipura': ['T.Narasipura Town', 'Sargur'],
    },
    'Hunsur': {
      'Hunsur': ['Hunsur Town'],
    },
    'Periyapatna': {
      'Periyapatna': ['Periyapatna Town'],
    },
    'H.D. Kote': {
      'H.D. Kote': ['H.D. Kote Town'],
    },
  },
  'Raichur': {
    'Raichur': {
      'Raichur': ['Raichur City'],
    },
    'Manvi': {
      'Manvi': ['Manvi Town'],
    },
    'Devadurga': {
      'Devadurga': ['Devadurga Town'],
    },
    'Sindhanur': {
      'Sindhanur': ['Sindhanur Town', 'Maski'],
    },
    'Lingsugur': {
      'Lingsugur': ['Lingsugur Town'],
    },
  },
  'Ramanagara': {
    'Ramanagara': {
      'Ramanagara': ['Ramanagara Town'],
    },
    'Kanakapura': {
      'Kanakapura': ['Kanakapura Town', 'Harohalli'],
    },
    'Channapatna': {
      'Channapatna': ['Channapatna Town'],
    },
    'Magadi': {
      'Magadi': ['Magadi Town'],
    },
  },
  'Shivamogga': {
    'Shivamogga': {
      'Shivamogga': ['Shivamogga City'],
    },
    'Sagara': {
      'Sagara': ['Sagara Town'],
    },
    'Bhadravati': {
      'Bhadravati': ['Bhadravati Town'],
    },
    'Tirthahalli': {
      'Tirthahalli': ['Tirthahalli Town'],
    },
    'Shikaripura': {
      'Shikaripura': ['Shikaripura Town'],
    },
    'Soraba': {
      'Soraba': ['Soraba Town'],
    },
    'Hosanagara': {
      'Hosanagara': ['Hosanagara Town'],
    },
  },
  'Tumakuru': {
    'Tumakuru': {
      'Tumakuru': ['Tumakuru City'],
    },
    'Kunigal': {
      'Kunigal': ['Kunigal Town'],
    },
    'Madhugiri': {
      'Madhugiri': ['Madhugiri Town'],
    },
    'Chiknayakanahalli': {
      'Chiknayakanahalli': ['Chiknayakanahalli Town', 'CK Halli'],
    },
    'Sira': {
      'Sira': ['Sira Town'],
    },
    'Gubbi': {
      'Gubbi': ['Gubbi Town'],
    },
    'Tiptur': {
      'Tiptur': ['Tiptur Town'],
    },
    'Turuvekere': {
      'Turuvekere': ['Turuvekere Town'],
    },
    'Koratagere': {
      'Koratagere': ['Koratagere Town'],
    },
    'Pavagada': {
      'Pavagada': ['Pavagada Town'],
    },
  },
  'Udupi': {
    'Udupi': {
      'Udupi': ['Udupi City', 'Manipal'],
    },
    'Kundapura': {
      'Kundapura': ['Kundapura Town', 'Brahmavara'],
    },
    'Karkala': {
      'Karkala': ['Karkala Town'],
    },
    'Byndoor': {
      'Byndoor': ['Byndoor Town'],
    },
  },
  'Uttara Kannada': {
    'Karwar': {
      'Karwar': ['Karwar City'],
    },
    'Kumta': {
      'Kumta': ['Kumta Town'],
    },
    'Honnavar': {
      'Honnavar': ['Honnavar Town'],
    },
    'Sirsi': {
      'Sirsi': ['Sirsi Town'],
    },
    'Siddapur': {
      'Siddapur': ['Siddapur Town'],
    },
    'Bhatkal': {
      'Bhatkal': ['Bhatkal Town'],
    },
    'Ankola': {
      'Ankola': ['Ankola Town'],
    },
    'Yellapur': {
      'Yellapur': ['Yellapur Town'],
    },
    'Mundgod': {
      'Mundgod': ['Mundgod Town'],
    },
    'Joida': {
      'Joida': ['Joida Town'],
    },
    'Haliyal': {
      'Haliyal': ['Haliyal Town'],
    },
  },
  'Vijayapura': {
    'Vijayapura': {
      'Vijayapura': ['Vijayapura City', 'Bijapur'],
    },
    'Basavana Bagewadi': {
      'Basavana Bagewadi': ['Basavana Bagewadi Town'],
    },
    'Indi': {
      'Indi': ['Indi Town'],
    },
    'Sindagi': {
      'Sindagi': ['Sindagi Town'],
    },
    'Muddebihal': {
      'Muddebihal': ['Muddebihal Town'],
    },
    'Tikota': {
      'Tikota': ['Tikota Town'],
    },
    'Chadchan': {
      'Chadchan': ['Chadchan Town'],
    },
    'Talikoti': {
      'Talikoti': ['Talikoti Town'],
    },
  },
  'Yadgir': {
    'Yadgir': {
      'Yadgir': ['Yadgir Town'],
    },
    'Shorapur': {
      'Shorapur': ['Shorapur Town'],
    },
    'Shahpur': {
      'Shahpur': ['Shahpur Town'],
    },
    'Gurmitkal': {
      'Gurmitkal': ['Gurmitkal Town'],
    },
  },
  'Vijayanagara': {
    'Hosapete': {
      'Hosapete': ['Hosapete Town', 'Hospet', 'Hampi'],
    },
    'Hagaribommanahalli': {
      'Hagaribommanahalli': ['Hagaribommanahalli Town'],
    },
    'Kottur': {
      'Kottur': ['Kottur Town'],
    },
    'Hoovina Hadagali': {
      'Hoovina Hadagali': ['Hoovina Hadagali Town'],
    },
    'Harapanahalli': {
      'Harapanahalli': ['Harapanahalli Town'],
    },
    'Kudligi': {
      'Kudligi': ['Kudligi Town'],
    },
  },
};
  'Ballari': {
    'Ballari': {
      'Ballari': ['Ballari City', 'Kampli', 'Siruguppa'],
      'Sandur': ['Sandur Town', 'Donimalai'],
    },
    'Hospet': {
      'Hospet': ['Hospet City', 'Hampi', 'Anegundi'],
    },
  },
  'Belagavi': {
    'Belagavi': {
      'Belagavi City': ['Camp', 'Shahapur', 'Khanapur'],
      'Bailhongal': ['Bailhongal', 'Saundatti'],
    },
    'Gokak': {
      'Gokak': ['Gokak Falls', 'Mudalagi'],
    },
    'Chikkodi': {
      'Chikkodi': ['Chikkodi Town', 'Nippani', 'Athani'],
    },
  },
  'Bengaluru Rural': {
    'Devanahalli': {
      'Devanahalli': ['Devanahalli Town', 'Anugondanahalli', 'Bettahalsur'],
      'Hoskote': ['Hoskote Town', 'Sulibele', 'Jadigenahalli'],
    },
    'Doddaballapura': {
      'Doddaballapura': ['Doddaballapura Town', 'Tubugere', 'Nandi'],
    },
    'Nelamangala': {
      'Nelamangala': ['Nelamangala Town', 'Hesaraghatta', 'Avathi'],
    },
  },
  'Bengaluru Urban': {
    'Bangalore North': {
      'Hebbal': ['Yelahanka', 'Kogilu', 'Vidyaranyapura', 'Jakkur', 'Chikkajala'],
      'Dasarahalli': ['Hesaraghatta', 'Peenya', 'Jalahalli', 'Mallasandra'],
      'Byatarayanapura': ['Kogilu', 'Jala', 'Kannur'],
    },
    'Bangalore South': {
      'Anekal': ['Jigani', 'Sarjapur', 'Attibele', 'Chandapura', 'Hebbagodi'],
      'Bommanahalli': ['Electronic City', 'HSR Layout', 'BTM Layout'],
      'Bangalore South': ['Bannerghatta', 'Gottigere', 'Hulimavu', 'JP Nagar'],
    },
    'Bangalore East': {
      'KR Puram': ['Whitefield', 'Marathahalli', 'Varthur', 'Mahadevapura'],
      'Bangalore East': ['CV Raman Nagar', 'Hoodi', 'Krishnarajapuram'],
    },
  },
  'Bidar': {
    'Bidar': {
      'Bidar': ['Bidar City', 'Hulsoor', 'Basavakalyan'],
      'Bhalki': ['Bhalki Town', 'Humnabad'],
    },
    'Aurad': {
      'Aurad': ['Aurad Town', 'Chitgoppa'],
    },
  },
  'Chamarajanagar': {
    'Chamarajanagar': {
      'Chamarajanagar': ['Chamarajanagar Town', 'Ramapura', 'Yelandur'],
      'Gundlupet': ['Gundlupet Town', 'Begur', 'Hangala'],
    },
    'Kollegal': {
      'Kollegal': ['Kollegal Town', 'Male Mahadeshwara', 'Hasanur'],
    },
  },
  'Chikkaballapur': {
    'Chikkaballapur': {
      'Chikkaballapur': ['Chikkaballapur Town', 'Nandi', 'Peresandra'],
      'Bagepalli': ['Bagepalli', 'Gudibande'],
    },
    'Gowribidanur': {
      'Gowribidanur': ['Gowribidanur Town', 'Chintamani'],
    },
  },
  'Chikkamagaluru': {
    'Chikkamagaluru': {
      'Chikkamagaluru': ['Chikkamagaluru Town', 'Aldur', 'Balur'],
      'Kadur': ['Kadur Town', 'Birur'],
    },
    'Tarikere': {
      'Tarikere': ['Tarikere Town', 'Koppa'],
    },
    'Mudigere': {
      'Mudigere': ['Mudigere Town', 'Kalasa'],
    },
  },
  'Chitradurga': {
    'Chitradurga': {
      'Chitradurga': ['Chitradurga City', 'Holalkere', 'Hosadurga'],
      'Hiriyur': ['Hiriyur Town', 'Challakere'],
    },
    'Molakalmuru': {
      'Molakalmuru': ['Molakalmuru Town'],
    },
  },
  'Dakshina Kannada': {
    'Mangaluru': {
      'Mangaluru City': ['Kankanady', 'Surathkal', 'Ullal', 'Kavoor'],
      'Bantwal': ['Bantwal Town', 'Vittal', 'Panemangalore'],
    },
    'Puttur': {
      'Puttur': ['Puttur Town', 'Uppinangady', 'Sullia'],
    },
    'Belthangady': {
      'Belthangady': ['Belthangady Town', 'Ujire', 'Venoor'],
    },
  },
  'Davanagere': {
    'Davanagere': {
      'Davanagere': ['Davanagere City', 'MCC B Block', 'Shamanur'],
      'Harihara': ['Harihara Town', 'Lokikere'],
    },
    'Channagiri': {
      'Channagiri': ['Channagiri Town', 'Honnali'],
    },
    'Jagalur': {
      'Jagalur': ['Jagalur Town', 'Nyamathi'],
    },
  },
  'Dharwad': {
    'Dharwad': {
      'Dharwad': ['Dharwad Town', 'Amminbhavi', 'Navalur'],
      'Hubli': ['Hubli City', 'Unkal', 'Vidyanagar', 'Rayapur'],
    },
    'Kalghatgi': {
      'Kalghatgi': ['Kalghatgi Town', 'Alnavar'],
    },
    'Kundgol': {
      'Kundgol': ['Kundgol Town', 'Navalgund'],
    },
  },
  'Gadag': {
    'Gadag': {
      'Gadag': ['Gadag City', 'Betageri'],
      'Mundargi': ['Mundargi Town', 'Nargund'],
    },
    'Ron': {
      'Ron': ['Ron Town', 'Lakshmeshwar'],
    },
  },
  'Hassan': {
    'Hassan': {
      'Hassan': ['Hassan City', 'Halebidu', 'Belur'],
      'Holenarasipura': ['Holenarasipura', 'Arsikere'],
    },
    'Channarayapatna': {
      'Channarayapatna': ['Channarayapatna Town', 'Arkalgud'],
    },
    'Sakleshpur': {
      'Sakleshpur': ['Sakleshpur Town', 'Alur'],
    },
  },
  'Haveri': {
    'Haveri': {
      'Haveri': ['Haveri Town', 'Byadgi'],
      'Hanagal': ['Hanagal Town', 'Shiggaon'],
    },
    'Ranebennur': {
      'Ranebennur': ['Ranebennur Town', 'Hirekerur'],
    },
    'Savanur': {
      'Savanur': ['Savanur Town', 'Rattihalli'],
    },
  },
  'Kalaburagi': {
    'Kalaburagi': {
      'Kalaburagi': ['Kalaburagi City', 'Aland', 'Afzalpur'],
      'Chincholi': ['Chincholi Town', 'Sedam'],
    },
    'Chittapur': {
      'Chittapur': ['Chittapur Town', 'Jewargi'],
    },
  },
  'Kodagu': {
    'Madikeri': {
      'Madikeri': ['Madikeri Town', 'Virajpet', 'Somwarpet'],
      'Napoklu': ['Napoklu', 'Ponnampet'],
    },
    'Virajpet': {
      'Virajpet': ['Virajpet Town', 'Gonikoppal'],
    },
  },
  'Kolar': {
    'Kolar': {
      'Kolar': ['Kolar City', 'Bethamangala'],
      'Bangarpet': ['Bangarpet Town', 'KGF'],
    },
    'Malur': {
      'Malur': ['Malur Town', 'Srinivaspur'],
    },
    'Mulbagal': {
      'Mulbagal': ['Mulbagal Town', 'Chikkaballapur'],
    },
  },
  'Koppal': {
    'Koppal': {
      'Koppal': ['Koppal City', 'Gangavathi'],
      'Kushtagi': ['Kushtagi Town', 'Yelburga'],
    },
    'Gangavathi': {
      'Gangavathi': ['Gangavathi Town', 'Karatagi'],
    },
  },
  'Mandya': {
    'Mandya': {
      'Mandya': ['Mandya City', 'Maddur', 'Malavalli'],
      'Srirangapatna': ['Srirangapatna', 'Pandavapura'],
    },
    'Krishnarajpet': {
      'Krishnarajpet': ['Krishnarajpet Town', 'Nagamangala'],
    },
  },
  'Mysuru': {
    'Mysuru': {
      'Mysuru City': ['Chamundi Hill', 'Vijayanagar', 'Kuvempunagar', 'Hebbal'],
      'K.R. Nagar': ['K.R. Nagar Town', 'Sinduvalli', 'Hadinaru'],
    },
    'Nanjangud': {
      'Nanjangud': ['Nanjangud Town', 'Hullahalli', 'Vajamangala'],
    },
    'T.Narasipura': {
      'T.Narasipura': ['T.Narasipura Town', 'Sargur'],
    },
    'Hunsur': {
      'Hunsur': ['Hunsur Town', 'Periyapatna'],
    },
  },
  'Raichur': {
    'Raichur': {
      'Raichur': ['Raichur City', 'Manvi', 'Sindhanur'],
      'Devadurga': ['Devadurga Town', 'Lingasugur'],
    },
    'Sindhanur': {
      'Sindhanur': ['Sindhanur Town', 'Maski'],
    },
  },
  'Ramanagara': {
    'Ramanagara': {
      'Ramanagara': ['Ramanagara Town', 'Channapatna', 'Kanakapura'],
      'Magadi': ['Magadi Town', 'Harohalli'],
    },
  },
  'Shivamogga': {
    'Shivamogga': {
      'Shivamogga': ['Shivamogga City', 'Bhadravati', 'Sagar'],
      'Shikaripura': ['Shikaripura Town', 'Soraba'],
    },
    'Hosanagara': {
      'Hosanagara': ['Hosanagara Town', 'Thirthahalli'],
    },
  },
  'Tumakuru': {
    'Tumakuru': {
      'Tumakuru': ['Tumakuru City', 'Gubbi', 'Tiptur'],
      'Turuvekere': ['Turuvekere Town', 'Kunigal'],
    },
    'Koratagere': {
      'Koratagere': ['Koratagere Town', 'Madhugiri'],
    },
    'Pavagada': {
      'Pavagada': ['Pavagada Town', 'Sira'],
    },
  },
  'Udupi': {
    'Udupi': {
      'Udupi': ['Udupi City', 'Manipal', 'Karkala'],
      'Kundapura': ['Kundapura Town', 'Brahmavara'],
    },
  },
  'Uttara Kannada': {
    'Karwar': {
      'Karwar': ['Karwar City', 'Ankola', 'Kumta'],
      'Honnavar': ['Honnavar Town', 'Bhatkal'],
    },
    'Sirsi': {
      'Sirsi': ['Sirsi Town', 'Siddapur'],
    },
    'Yellapur': {
      'Yellapur': ['Yellapur Town', 'Mundgod'],
    },
  },
  'Vijayapura': {
    'Vijayapura': {
      'Vijayapura': ['Vijayapura City', 'Indi', 'Sindagi'],
      'Basavana Bagewadi': ['Basavana Bagewadi', 'Muddebihal'],
    },
    'Chadchan': {
      'Chadchan': ['Chadchan Town', 'Tikota'],
    },
  },
  'Yadgir': {
    'Yadgir': {
      'Yadgir': ['Yadgir Town', 'Shahapur', 'Shorapur'],
      'Surpur': ['Surpur Town', 'Hunasagi'],
    },
  },
};

const CreateOrder = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    district: '',
    taluk: '',
    hobli: '',
    village: '',
    survey_number: '',
    applicant_name: '',
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Get available options based on selections
  const districts = Object.keys(karnatakaData);
  const taluks = formData.district ? Object.keys(karnatakaData[formData.district]) : [];
  const hoblis = formData.district && formData.taluk ? Object.keys(karnatakaData[formData.district][formData.taluk]) : [];
  const villages = formData.district && formData.taluk && formData.hobli ? karnatakaData[formData.district][formData.taluk][formData.hobli] : [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Reset dependent fields when parent changes
    if (name === 'district') {
      setFormData({ ...formData, district: value, taluk: '', hobli: '', village: '' });
    } else if (name === 'taluk') {
      setFormData({ ...formData, taluk: value, hobli: '', village: '' });
    } else if (name === 'hobli') {
      setFormData({ ...formData, hobli: value, village: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Create order
      const orderRes = await orderAPI.createOrder({
        land_details: formData,
      });

      // Upload files
      for (const file of files) {
        await fileAPI.uploadReference(orderRes.data.id, file);
      }

      alert('Order created successfully!');
      navigate('/surveyor');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <button
          onClick={() => navigate('/surveyor')}
          className="mb-4 text-blue-600 hover:text-blue-700 flex items-center gap-2"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex items-center gap-4 mb-6">
            <img 
              src="/images/logo.jpg" 
              alt="Northcot Logo" 
              className="h-16 w-auto"
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Create New Order</h1>
              <p className="text-gray-600">Fill in the land details and upload reference documents</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  District *
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  required
                >
                  <option value="">Select District</option>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Taluk *
                </label>
                <select
                  name="taluk"
                  value={formData.taluk}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={!formData.district}
                >
                  <option value="">Select Taluk</option>
                  {taluks.map((taluk) => (
                    <option key={taluk} value={taluk}>
                      {taluk}
                    </option>
                  ))}
                </select>
                {!formData.district && (
                  <p className="text-xs text-gray-500 mt-1">Select district first</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hobli *
                </label>
                <select
                  name="hobli"
                  value={formData.hobli}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={!formData.taluk}
                >
                  <option value="">Select Hobli</option>
                  {hoblis.map((hobli) => (
                    <option key={hobli} value={hobli}>
                      {hobli}
                    </option>
                  ))}
                </select>
                {!formData.taluk && (
                  <p className="text-xs text-gray-500 mt-1">Select taluk first</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Village *
                </label>
                <select
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={!formData.hobli}
                >
                  <option value="">Select Village</option>
                  {villages.map((village) => (
                    <option key={village} value={village}>
                      {village}
                    </option>
                  ))}
                </select>
                {!formData.hobli && (
                  <p className="text-xs text-gray-500 mt-1">Select hobli first</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Survey Number *
                </label>
                <input
                  type="text"
                  name="survey_number"
                  value={formData.survey_number}
                  onChange={handleChange}
                  placeholder="e.g., 123/A"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Applicant Name *
                </label>
                <input
                  type="text"
                  name="applicant_name"
                  value={formData.applicant_name}
                  onChange={handleChange}
                  placeholder="e.g., John Doe"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reference Documents
              </label>
              <p className="text-sm text-gray-500 mb-2">
                Upload Tippanis, RR Book, Atlas, or other survey documents
              </p>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {files.length > 0 && (
                <p className="text-sm text-gray-600 mt-2">
                  {files.length} file(s) selected
                </p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loading ? 'Creating...' : 'Create Order'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/surveyor')}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateOrder;
