import argentinaLogo from '../assets/logos/argentina.svg';
import arsenalLogo from '../assets/logos/arsenal.svg';
import barcelonaLogo from '../assets/logos/barcelona.svg';
import bayernMunichLogo from '../assets/logos/bayern-munich.svg';
import brazilLogo from '../assets/logos/brazil.svg';
import chelseaLogo from '../assets/logos/chelsea.svg';
import franceLogo from '../assets/logos/france.svg';
import germanyLogo from '../assets/logos/germany.svg';
import liverpoolLogo from '../assets/logos/liverpool.svg';
import manchesterCityLogo from '../assets/logos/manchester-city.svg';
import manchesterUnitedLogo from '../assets/logos/manchester-united.svg';
import portugalLogo from '../assets/logos/portugal.svg';
import psgLogo from '../assets/logos/psg.svg';
import realMadridLogo from '../assets/logos/real-madrid.svg';

export interface TeamLogoEntry {
  src: string;
  alt: string;
  sourceLabel: string;
  isFlag?: boolean;
}

export const TEAM_LOGOS: Record<string, TeamLogoEntry> = {
  'real-madrid': {
    src: realMadridLogo,
    alt: 'Real Madrid C.F. crest',
    sourceLabel: 'Wikimedia Commons / Wikipedia (File:Real_Madrid_CF.svg)',
  },
  barcelona: {
    src: barcelonaLogo,
    alt: 'FC Barcelona crest',
    sourceLabel: 'Wikimedia Commons / Wikipedia (File:FC_Barcelona_(crest).svg)',
  },
  'manchester-united': {
    src: manchesterUnitedLogo,
    alt: 'Manchester United F.C. crest',
    sourceLabel: 'Wikimedia Commons / Wikipedia (File:Manchester_United_FC_crest.svg)',
  },
  'manchester-city': {
    src: manchesterCityLogo,
    alt: 'Manchester City F.C. badge',
    sourceLabel: 'Wikimedia Commons / Wikipedia (File:Manchester_City_FC_badge.svg)',
  },
  liverpool: {
    src: liverpoolLogo,
    alt: 'Liverpool F.C. crest',
    sourceLabel: 'Wikimedia Commons / Wikipedia (File:Liverpool_FC.svg)',
  },
  arsenal: {
    src: arsenalLogo,
    alt: 'Arsenal F.C. crest',
    sourceLabel: 'Wikimedia Commons / Wikipedia (File:Arsenal_FC.svg)',
  },
  chelsea: {
    src: chelseaLogo,
    alt: 'Chelsea F.C. crest',
    sourceLabel: 'Wikimedia Commons / Wikipedia (File:Chelsea_FC.svg)',
  },
  psg: {
    src: psgLogo,
    alt: 'Paris Saint-Germain F.C. crest',
    sourceLabel: 'Wikimedia Commons / Wikipedia (File:Paris_Saint-Germain_F.C..svg)',
  },
  'bayern-munich': {
    src: bayernMunichLogo,
    alt: 'FC Bayern Munich crest',
    sourceLabel: 'Wikimedia Commons (File:FC_Bayern_München_logo_(2017).svg)',
  },
  argentina: {
    src: argentinaLogo,
    alt: 'Argentina national flag',
    sourceLabel: 'Wikimedia Commons (File:Flag_of_Argentina.svg)',
    isFlag: true,
  },
  brazil: {
    src: brazilLogo,
    alt: 'Brazil national flag',
    sourceLabel: 'FlagCDN / Public Domain (br.svg)',
    isFlag: true,
  },
  portugal: {
    src: portugalLogo,
    alt: 'Portugal national flag',
    sourceLabel: 'FlagCDN / Public Domain (pt.svg)',
    isFlag: true,
  },
  france: {
    src: franceLogo,
    alt: 'France national flag',
    sourceLabel: 'FlagCDN / Public Domain (fr.svg)',
    isFlag: true,
  },
  germany: {
    src: germanyLogo,
    alt: 'Germany national flag',
    sourceLabel: 'FlagCDN / Public Domain (de.svg)',
    isFlag: true,
  },
};
