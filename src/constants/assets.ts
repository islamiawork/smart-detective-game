/**
 * Local asset paths inside /public/assets/aistudio/
 * Easily replaceable with local files when exporting for offline Windows playback.
 */
export const GAME_ASSETS = {
  introVideo: '/assets/aistudio/gemini_generated_video_4535bdcf_34228e03.mp4',
  heroCover: '/assets/aistudio/_________________________________2846a408.png',
  leadDetective: '/assets/aistudio/______________________________d1e9ccc4.png',
  assistant: '/assets/aistudio/__________________________8910282b.png',
  suspect: '/assets/aistudio/_______________________________091ec1b0.png',
  redTeam: '/assets/aistudio/_____________________b15cc9a0.png',
  blueTeam: '/assets/aistudio/_____________________8761d7e7.png',
  culturalQuestionsBank: '/assets/aistudio/cultural_questions_600_eb07ec2e.json',

  // Case 01: سرقة الجوهرة الملكية (The Royal Jewel Heist)
  case01Spec: '/assets/aistudio/case-01_8eb4227d.json',
  crimeScene: '/assets/aistudio/__________________________f5b5cb68.png',

  // Clean individual character portraits
  suspectGuard: '/assets/aistudio/_______________________57b9cd4f.png',
  suspectBusinessman: '/assets/aistudio/___________________________c821db61.png',
  suspectCurator: '/assets/aistudio/____________________________d398ca0d.png',
  suspectArchaeologist: '/assets/aistudio/_________________________________4fbfccef.png',

  // Individual evidence cards (1-5 investigation, 6 strictly final_reveal_only)
  evidence01: '/assets/aistudio/____________________________b6bd46ac.png',
  evidence02: '/assets/aistudio/_______________________________172bf3e4.png',
  evidence03: '/assets/aistudio/_____________________________93a8d76f.png',
  evidence04: '/assets/aistudio/__________________________________fec3d174.png',
  evidence05: '/assets/aistudio/_________________________________2956128d.png',
  evidence06: '/assets/aistudio/_______6___________________________d9915cec.png',

  // Interrogation summary & Final Truth Reveal boards
  interrogationSummary: '/assets/aistudio/____________________________________bbb35a7d.png',
  finalRevealBoard: '/assets/aistudio/_________________________guilty_d96ff04a.png',

  // Case 02: لغز الخزنة المغلقة واختفاء المؤسس (The Locked Vault Mystery)
  case02Samer: '/assets/aistudio/1._____________________________________43f1a9fa.jpeg',
  case02Yousef: '/assets/aistudio/2.___________________________3066b819.jpeg',
  case02Fouad: '/assets/aistudio/3.________________________f5467703.jpeg',
  case02Adam: '/assets/aistudio/4.____________________________104a1241.jpeg',
  case02Nader: '/assets/aistudio/___________________8dfa50c8.jpeg',

  // Case 02 Environments & Scenes
  case02ResearchCenter: '/assets/aistudio/1.______________2e33d745.jpeg',
  case02VaultRoom: '/assets/aistudio/4.____________________________________b4a0a8ea.jpeg',
  case02ControlRoom: '/assets/aistudio/2._____________________________81c1ec56.jpeg',
  case02FouadOffice: '/assets/aistudio/3._____________________________654f5521.jpeg',
  case02NaderOffice: '/assets/aistudio/_______________________e0f828ac.jpeg',

  // Case 02 Forensic Evidence Cards (1-7)
  case02Evidence01: '/assets/aistudio/1._______________c2b5a83f.jpeg',
  case02Evidence02: '/assets/aistudio/2.________________a47e62b0.jpeg',
  case02Evidence03: '/assets/aistudio/________________6afd4676.jpeg',
  case02Evidence04: '/assets/aistudio/_______________4d411679.jpeg',
  case02Evidence05: '/assets/aistudio/5.______________63b0613a.jpeg',
  case02Evidence06: '/assets/aistudio/6.________________ddbb3d7e.jpeg',
  case02Evidence07: '/assets/aistudio/7.______________________464334e9.jpeg',
} as const;

