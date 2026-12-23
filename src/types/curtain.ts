export type SewingMethod = 'standar' | 'hemat';
export type FabricWidthOption = 280 | 240 | 200 | 140 | 'custom';
export type FullnessOption = 2 | 2.5 | 3 | 'custom';
export type HematAllowance = 10 | 15 | 20 | 25;
export type FabricPatternType = 'polos' | 'bermotif';
export type PatternMatchType = 'straight' | 'half-drop' | 'railroaded';
export type HeadingStyle = 'smokering' | 'plisket' | 's-fold' | 'hook';
export type OpeningType = 'center' | 'one-way-left' | 'one-way-right';
export type MountingType = 'inside' | 'outside' | 'ceiling';

export interface ReferencePhoto {
  id: string;
  dataUrl: string;
  caption?: string;
  createdAt: string;
}

export interface CustomerInfo {
  nama: string;
  whatsapp: string;
  lokasi: string;
  alamat: string;
  catatan: string;
}

export interface CurtainRoom {
  id: string;
  namaBidang: string;
  lebarCm: string;
  tinggiCm: string;
  jumlahUnit: number;
  fabricWidthOption: FabricWidthOption;
  customFabricWidthCm: string;
  vitraseWidthOption?: FabricWidthOption;
  vitraseCustomWidthCm?: string;
  fullnessOption?: FullnessOption;
  customFullness?: string;
  vitraseFullness?: string;
  patternType?: FabricPatternType;
  patternMatch?: PatternMatchType;
  patternRepeatCm?: string;
  headingStyle?: HeadingStyle;
  openingType?: OpeningType;
  mountingType?: MountingType;
  fabricCode?: string;
  vitraseCode?: string;
  referencePhotos?: ReferencePhoto[];
  sewingMethod: SewingMethod;
  hematAllowance: HematAllowance;
  includeVitrase: boolean;
  includeRel: boolean;
  includeTassel: boolean;
  hargaGordenPerMeter?: string;
  hargaVitrasePerMeter?: string;
  hargaRelPerMeter?: string;
  hargaTasselPerPasang?: string;
  includePemasangan?: boolean;
  biayaPemasanganPerUnit?: string;
}

export interface FabricCalculationDetail {
  valid: boolean;
  mode: 'utuh' | 'panel';
  isExactEdgePanel: boolean;
  lebarBidangCm: number;
  tinggiJadiCm: number;
  lebarKainCm: number;
  toleransiCm: number;
  fullness: number;
  lebarKebutuhanCm: number;
  tinggiPotongCm: number;
  adjustedCutHeightCm: number;
  patternType: FabricPatternType;
  patternMatch: PatternMatchType;
  patternRepeatCm: number;
  repeatCount: number;
  forcedPanelByPattern: boolean;
  wasteMeterPerUnit: number;
  jumlahPanel: number;
  meterPerUnit: number;
  totalMeter: number;
}

export interface RoomCalculationResult {
  roomId: string;
  displayName: string;
  valid: boolean;
  lebarCm: number;
  tinggiCm: number;
  jumlahUnit: number;
  lebarKainCm: number;
  vitraseLebarKainCm: number;
  headingStyle: HeadingStyle;
  openingType: OpeningType;
  mountingType: MountingType;
  fabricCode: string;
  vitraseCode: string;
  sewingMethod: SewingMethod;
  toleransiCm: number;
  gorden: FabricCalculationDetail;
  vitrase: FabricCalculationDetail;
  biayaGordenPerUnit: number;
  biayaGordenTotal: number;
  hargaGordenPerMeter: number;
  includeVitrase: boolean;
  hargaVitrasePerMeter: number;
  biayaVitrasePerUnit: number;
  biayaVitraseTotal: number;
  includeRel: boolean;
  hargaRelPerMeter: number;
  panjangRelMeterPerUnit: number;
  panjangRelTotalMeter: number;
  biayaRelPerUnit: number;
  biayaRelTotal: number;
  includeTassel: boolean;
  hargaTasselPerPasang: number;
  tasselIsOneWay: boolean;
  tasselTotalPasang: number;
  tasselTotalPcs: number;
  biayaTasselPerUnit: number;
  biayaTasselTotal: number;
  includePemasangan: boolean;
  biayaPemasanganPerUnit: number;
  biayaPemasanganTotal: number;
  subtotalPerUnit: number;
  subtotalBidang: number;
}

export interface ProjectEstimate {
  id: string;
  estimateNumber: string;
  createdAt: string;
  updatedAt: string;
  customer: CustomerInfo;
  rooms: CurtainRoom[];
  totalProyek: number;
  totalBidang: number;
  totalUnit: number;
  totalMeterGorden: number;
}

export interface ProjectTotals {
  results: RoomCalculationResult[];
  totalProyek: number;
  totalMeterGorden: number;
  totalMeterVitrase: number;
  totalUnit: number;
  totalBidang: number;
  validBidangCount: number;
}
