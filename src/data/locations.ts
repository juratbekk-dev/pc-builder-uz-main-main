export interface RegionData {
  id: string;
  name: string;
  districts: string[];
  deliveryCost: number;
  estimatedDays: string;
}

export const uzbekistanRegions: RegionData[] = [
  {
    id: "tashkent-city",
    name: "Toshkent shahri",
    districts: [
      "Yunusobod tumani",
      "Chilonzor tumani",
      "Mirzo Ulug'bek tumani",
      "Yakkasaroy tumani",
      "Shayxontohur tumani",
      "Olmazor tumani",
      "Sergeli tumani",
      "Yashnobod tumani",
      "Uchtepa tumani",
      "Mirobod tumani",
      "Bektemir tumani",
      "Yangihayot tumani"
    ],
    deliveryCost: 0,
    estimatedDays: "Bugun yoki 1 kun"
  },
  {
    id: "tashkent-region",
    name: "Toshkent viloyati",
    districts: [
      "Chirchiq shahri",
      "Angren shahri",
      "Olmaliq shahri",
      "Bekobod shahri",
      "Yangiyo'l shahri",
      "Nurafshon shahri",
      "Bo'stonliq tumani",
      "Zangiota tumani",
      "Qibray tumani",
      "Parkent tumani",
      "Pskent tumani",
      "Oqqurg'on tumani",
      "Buka tumani",
      "Chinoz tumani",
      "O'rta Chirchiq tumani",
      "Yuqori Chirchiq tumani",
      "Toshkent tumani"
    ],
    deliveryCost: 35000,
    estimatedDays: "1-2 kun"
  },
  {
    id: "andijan",
    name: "Andijon",
    districts: [
      "Andijon shahri",
      "Asaka shahri",
      "Xonobod shahri",
      "Shahrixon tumani",
      "Xo'jaobod tumani",
      "Baliqchi tumani",
      "Marhamat tumani",
      "Qo'rg'ontepa tumani",
      "Paxtaobod tumani",
      "Oltinko'l tumani",
      "Izboskan tumani",
      "Buloqboshi tumani",
      "Jalaquduq tumani",
      "Ulug'nor tumani",
      "Andijon tumani"
    ],
    deliveryCost: 45000,
    estimatedDays: "1-3 kun"
  },
  {
    id: "namangan",
    name: "Namangan",
    districts: [
      "Namangan shahri",
      "Chust tumani",
      "Pop tumani",
      "Kosonsoy tumani",
      "To'raqo'rg'on tumani",
      "Uychi tumani",
      "Uchqo'rg'on tumani",
      "Norin tumani",
      "Mingbuloq tumani",
      "Yangiqo'rg'on tumani",
      "Namangan tumani",
      "Davlatobod tumani"
    ],
    deliveryCost: 45000,
    estimatedDays: "1-3 kun"
  },
  {
    id: "fergana",
    name: "Farg'ona",
    districts: [
      "Farg'ona shahri",
      "Qo'qon shahri",
      "Marg'ilon shahri",
      "Quvasoy shahri",
      "Quva tumani",
      "Rishton tumani",
      "Oltiariq tumani",
      "Bag'dod tumani",
      "Buvayda tumani",
      "Yozyovon tumani",
      "Beshariq tumani",
      "Uchko'prik tumani",
      "Toshloq tumani",
      "Farg'ona tumani",
      "So'x tumani",
      "Furgat tumani"
    ],
    deliveryCost: 45000,
    estimatedDays: "1-3 kun"
  },
  {
    id: "samarkand",
    name: "Samarqand",
    districts: [
      "Samarqand shahri",
      "Kattaqo'rg'on shahri",
      "Urgut tumani",
      "Jamboy tumani",
      "Bulung'ur tumani",
      "Paxtachi tumani",
      "Pastdarg'om tumani",
      "Narpay tumani",
      "Ishtixon tumani",
      "Toyloq tumani",
      "Oqdaryo tumani",
      "Qo'shrobot tumani",
      "Samarqand tumani",
      "Nurobod tumani"
    ],
    deliveryCost: 45000,
    estimatedDays: "1-3 kun"
  },
  {
    id: "bukhara",
    name: "Buxoro",
    districts: [
      "Buxoro shahri",
      "Kogon shahri",
      "G'ijduvon tumani",
      "Romitan tumani",
      "Vobkent tumani",
      "Jondor tumani",
      "Peshku tumani",
      "Shofirkon tumani",
      "Olot tumani",
      "Qorako'l tumani",
      "Qorovulbozor tumani",
      "Buxoro tumani"
    ],
    deliveryCost: 50000,
    estimatedDays: "2-3 kun"
  },
  {
    id: "navoiy",
    name: "Navoiy",
    districts: [
      "Navoiy shahri",
      "Zarafshon shahri",
      "Karmana tumani",
      "Qiziltepa tumani",
      "Xatirchi tumani",
      "Nurota tumani",
      "Uchquduq tumani",
      "Konimex tumani",
      "Tomdi tumani",
      "Navbahor tumani"
    ],
    deliveryCost: 50000,
    estimatedDays: "2-3 kun"
  },
  {
    id: "kashkadarya",
    name: "Qashqadaryo",
    districts: [
      "Qarshi shahri",
      "Shahrisabz shahri",
      "Kitob tumani",
      "Yakkabog' tumani",
      "Koson tumani",
      "Nishon tumani",
      "Muborak tumani",
      "Guzor tumani",
      "Qamashi tumani",
      "Chiroqchi tumani",
      "Dehqonobod tumani",
      "Qarshi tumani",
      "Shahrisabz tumani",
      "Ko'kdala tumani"
    ],
    deliveryCost: 50000,
    estimatedDays: "2-3 kun"
  },
  {
    id: "surkhandarya",
    name: "Surxondaryo",
    districts: [
      "Termiz shahri",
      "Denov tumani",
      "Sherobod tumani",
      "Jarqo'rg'on tumani",
      "Sho'rchi tumani",
      "Qumqo'rg'on tumani",
      "Sariosiyo tumani",
      "Uzun tumani",
      "Boysun tumani",
      "Angor tumani",
      "Muzrabot tumani",
      "Termiz tumani",
      "Oltonsoy tumani",
      "Bandixon tumani"
    ],
    deliveryCost: 55000,
    estimatedDays: "2-4 kun"
  },
  {
    id: "jizzakh",
    name: "Jizzax",
    districts: [
      "Jizzax shahri",
      "Zaamin tumani",
      "G'allaorol tumani",
      "Sharof Rashidov tumani",
      "Paxtakor tumani",
      "Do'stlik tumani",
      "Mirzacho'l tumani",
      "Arnasoy tumani",
      "Zarbdor tumani",
      "Baxmal tumani",
      "Yangiobod tumani",
      "Forish tumani"
    ],
    deliveryCost: 45000,
    estimatedDays: "1-3 kun"
  },
  {
    id: "syrdarya",
    name: "Sirdaryo",
    districts: [
      "Guliston shahri",
      "Yangiyer shahri",
      "Shirin shahri",
      "Boyovut tumani",
      "Sayxunobod tumani",
      "Mirzaobod tumani",
      "Sardoba tumani",
      "Oqoltin tumani",
      "Xovost tumani",
      "Guliston tumani"
    ],
    deliveryCost: 40000,
    estimatedDays: "1-2 kun"
  },
  {
    id: "khorezm",
    name: "Xorazm",
    districts: [
      "Urganch shahri",
      "Xiva shahri",
      "Xonka tumani",
      "Shovot tumani",
      "Gurlan tumani",
      "Qo'shko'pir tumani",
      "Yangiariq tumani",
      "Yangibozor tumani",
      "Bog'ot tumani",
      "Tuproqqal'a tumani",
      "Urganch tumani",
      "Xiva tumani"
    ],
    deliveryCost: 55000,
    estimatedDays: "2-4 kun"
  },
  {
    id: "karakalpakstan",
    name: "Qoraqalpog'iston Respublikasi",
    districts: [
      "Nukus shahri",
      "Qo'ng'irot tumani",
      "Xo'jayli tumani",
      "Beruniy tumani",
      "To'rtko'l tumani",
      "Chimboy tumani",
      "Taxiatosh tumani",
      "Amudaryo tumani",
      "Kegeyli tumani",
      "Qonliko'l tumani",
      "Shumanay tumani",
      "Taxtako'pir tumani",
      "Mo'ynoq tumani",
      "Qorao'zak tumani",
      "Nukus tumani",
      "Bozataw tumani"
    ],
    deliveryCost: 60000,
    estimatedDays: "3-5 kun"
  }
];

export const uзбекистанRegions = uzbekistanRegions;

export function getRegionByName(name: string): RegionData {
  const found = uzbekistanRegions.find((r) => r.name.toLowerCase() === name.toLowerCase());
  return found || uzbekistanRegions[0];
}

