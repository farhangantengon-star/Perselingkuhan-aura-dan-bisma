/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  MoreVertical, 
  Phone, 
  Video, 
  CheckCheck, 
  ChevronLeft,
  Smile,
  Paperclip,
  Camera,
  Mic,
  Send
} from 'lucide-react';

// Types
interface Message {
  id: string;
  sender: 'me' | 'her';
  text: string;
  timestamp: string;
  isDeleted?: boolean;
}

interface Choice {
  id: string;
  text: string;
  nextStep: number;
  isSystem?: boolean; // If true, the choice bubble won't show in chat
}

interface StoryStep {
  id: number;
  systemMsg?: string;
  herReply?: string[]; // Array for multiple bubbles
  choices?: Choice[];
  gameEnd?: boolean;
  endingType?: 'standard' | 'secret' | 'good';
  onEnter?: () => void;
  statusImage?: string; // If present, shows a status view instead of chat
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [showEnding, setShowEnding] = useState<null | 'standard' | 'secret' | 'good'>(null);
  const [activeStatus, setActiveStatus] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Story Script
  const story: StoryStep[] = [
    {
      id: 0,
      choices: [
        { id: 'c1', text: "Pagi Aura ❤️", nextStep: 1 },
        { id: 'c2', text: "Aura, udah bangun? Kangen nih...", nextStep: 1 }
      ]
    },
    {
      id: 1,
      herReply: ["Pagi.", "Baru bangun ini.", "Ada apa Bis?"],
      choices: [
        { id: 'c3', text: "Tidur nyenyak semalam? Kok balesnya singkat gitu?", nextStep: 2 },
        { id: 'c4', text: "Tumben udah bangun jam segini, lagi ada acara ya?", nextStep: 3 }
      ]
    },
    {
      id: 2,
      herReply: ["Nyenyak kok.", "Cuma lagi pusing aja dikit.", "Emangnya harus bales gimana?"],
      choices: [
        { id: 'c7', text: "Maaf Ra, semalam aku telpon kok gak diangkat?", nextStep: 6 },
        { id: 'c8', text: "Iya maaf, cuma ngerasa kamu beda aja pagi ini...", nextStep: 7 }
      ]
    },
    {
      id: 3,
      herReply: ["Iya nih, mau siap-siap keluar.", "Ada urusan mendadak bentar.", "Kenapa Bis?"],
      choices: [
        { id: 'c5', text: "Siap-siap ke mana Ra? Bukannya hari ini libur kerja?", nextStep: 4 },
        { id: 'c6', text: "Gak apa-apa, semangat ya siap-siapnya!", nextStep: 5 }
      ]
    },
    {
      id: 4,
      herReply: ["Mau keluar sama temen.", "Urusan penting, gak bisa ditunda.", "Gak usah nanya-nanya dulu ya, aku lagi buru-buru."],
      choices: [
        { id: 'c9', text: "Sama siapa Ra? Perasaan kemarin bilangnya mau istirahat di rumah...", nextStep: 8 },
        { id: 'c10', text: "Oh oke, jangan lupa sarapan ya sayang.", nextStep: 5 }
      ]
    },
    {
      id: 5,
      herReply: ["Y.", "Kabari nanti ya kalau udah luang."],
      choices: [
        { id: 'c22_initial', text: "(Tunggu 40 Menit...)", nextStep: 18, isSystem: true }
      ]
    },
    {
      id: 6,
      herReply: ["Hp aku silent semalam, aku langsung tidur.", "Pusing banget, gak mau diganggu siapapun."],
      choices: [
        { id: 'c12', text: "Pusing kenapa? Perlu aku ke sana bawain obat?", nextStep: 10 },
        { id: 'c13', text: "Oh gitu, tapi sekarang udah mendingan kan?", nextStep: 11 }
      ]
    },
    {
      id: 7,
      herReply: ["Gak ada yang beda.", "Kamunya aja yang selalu cari-cari masalah.", "Bisa gak sih sehari aja gak bikin aku pusing?"],
      choices: [
        { id: 'c14', text: "Iya maaf Ra, aku cuma khawatiran aja.", nextStep: 11 }
      ]
    },
    {
      id: 8,
      herReply: ["Sama temen lama.", "Duh jangan mulai deh Bisma, aku tuh lagi ribet ini.", "Gak usah mulai interogasi pagi-pagi gini."],
      choices: [
        { id: 'c15', text: "Aku bukan interogasi Ra, cuma nanya baik-baik...", nextStep: 12 },
        { id: 'c16', text: "Semalem aku liat status temen kamu, kamu lagi di resto ya?", nextStep: 13 }
      ]
    },
    {
      id: 10,
      herReply: ["Gak usah.", "Aku bukan anak kecil yang harus dijagain.", "Udah ya, aku mau jalan dulu."],
      choices: [
        { id: 'c17', text: "Loh, tapi nanti malam kita jadi kan?", nextStep: 14 }
      ]
    },
    {
      id: 11,
      herReply: ["Gak tau.", "Lagi pengen tenang aja.", "Dah ya, pusing aku chat terus."],
      choices: [
        { id: 'c18', text: "Tenang gimana maksudnya? Kamu mau kita break?", nextStep: 15 }
      ]
    },
    {
      id: 12,
      herReply: ["Pertanyaan kamu tuh selalu berat.", "Berasa dipenjara tau gak.", "Lama-lama aku capek ngadepin sifat kamu."],
      choices: [
        { id: 'c19', text: "Iya maaf Ra, aku gak maksud bikin kamu ngerasa gitu.", nextStep: 15 }
      ]
    },
    {
      id: 13,
      herReply: ["Ooh itu. Iya, emang kenapa? Salah?", "Sama temen kantor kok.", "Kenapa? Curiga lagi? Capek tau dituduh terus."],
      choices: [
        { id: 'c20_fix', text: "Bukannya katanya pusing dan langsung tidur?", nextStep: 16 }
      ]
    },
    {
      id: 14,
      herReply: ["Gak janji ya.", "Mood aku lagi hancur.", "Mending kamu di rumah aja deh."],
      choices: [
        { id: 'c21', text: "Tapi kan ini anniversary kita Ra...", nextStep: 17 }
      ]
    },
    {
      id: 15,
      herReply: ["Terserah kamu mau simpulkan apa.", "Intinya jangan ganggu aku dulu.", "Capek banget ngadepin sikap kamu."],
      choices: [
        { id: 'c22', text: "(Tunggu 40 Menit...)", nextStep: 18, isSystem: true }
      ]
    },
    {
      id: 16,
      herReply: ["Ya ampun Bisma, itu dadakan!", "Cuma sebentar kok, masa aku harus lapor semuanya?", "Lama-lama berasa gak punya privasi aku sama kamu."],
      choices: [
        { id: 'c23', text: "Bukan soal privasi Ra, tapi soal kejujuran.", nextStep: 15 }
      ]
    },
    {
      id: 17,
      herReply: ["Lupa.", "Mending kita tunda aja. Gak usah maksa kalau akunya lagi malas.", "Makin kamu paksa, makin aku gak mau."],
      choices: [
        { id: 'c24', text: "Oke, aku ngalah. Hati-hati di jalan ya.", nextStep: 18, isSystem: true }
      ]
    },
    {
      id: 18,
      systemMsg: "40 Menit Berlalu...\nStatus Aura: Terakhir dilihat jam 09:42",
      herReply: ["Dah sampai ya.", "Gak usah chat melulu, aku lagi ribet di sini."],
      choices: [
        { id: 'c25', text: "Sudah sampai mana Ra? Kabari kalau sudah santai ya.", nextStep: 19 }
      ]
    },
    {
      id: 19,
      herReply: ["Lagi di Senayan, ada meeting dadakan.", "Udah ya, gak enak kalau pegang hp terus depan klien."],
      choices: [
        { id: 'c26', text: "Meeting jam segini? Hari libur Ra?", nextStep: 20 }
      ]
    },
    {
      id: 20,
      herReply: ["Udah ya Bisma, klien aku udah dateng.", "Cari kesibukan lain deh daripada nanya melulu.", "Baru sempat pegang hp ini."],
      choices: [
        { id: 'c27', text: "Ok, selamat meeting ya. Maaf kalau ganggu.", nextStep: 21 }
      ]
    },
    {
      id: 21,
      systemMsg: "3 Jam Kemudian...",
      choices: [
        { id: 'c28', text: "Aura? Sudah selesai meetingnya?", nextStep: 22 }
      ]
    },
    {
      id: 22,
      herReply: ["Sayang nanti jam 7 ya ❤️", "Salah pencet."], 
      choices: [
        { id: 'c29', text: "Maksudnya apa itu? Sayang siapa Aura?!", nextStep: 23 },
        { id: 'c30', text: "Salah kirim ya? Buat siapa itu?", nextStep: 23 }
      ]
    },
    {
      id: 23,
      herReply: ["Dibilang salah pencet ya salah pencet, jangan dibesar-besarin!", "Itu chat buat grup kantor, manggilnya emang gitu.", "Lama-lama capek aku jelasin hal sepele terus ke kamu.", "Kayaknya emang kita udah gak sejalan kalau kamu curigaan mulu."],
      choices: [
        { id: 'c31', text: "Gak sejalan atau kamu yang udah ada yang lain?", nextStep: 24 },
        { id: 'c32', text: "Tapi itu jelas banget chat personal Ra, jangan bohong...", nextStep: 24 }
      ]
    },
    {
      id: 24,
      herReply: ["Maksud kamu apa nanya-nanya gitu?", "Beneran deh Bisma, aku capek sama sikap kamu ini.", "Nanti malem fiks ya, aku gak bisa keluar. Mau istirahat di rumah.", "Gak usah jemput."],
      choices: [
        { id: 'c33', text: "Loh, semalam kamu bilang mau langsung tidur, tapi aku liat mobil kamu di Senopati...", nextStep: 25 },
        { id: 'c34', text: "Ya udah kalau emang capek banget...", nextStep: 26 }
      ]
    },
    {
      id: 25,
      herReply: ["Senopati? Sok tau banget sih.", "Salah liat kali, mobil tipe gitu kan banyak banget.", "Gak usah nyari-nyari kesalahan aku terus bisa?"],
      choices: [
        { id: 'c35', text: "Plat nomornya jelas kok Ra, aku gak mungkin salah liat.", nextStep: 27 }
      ]
    },
    {
      id: 26,
      herReply: ["Dah ya.", "Mau istirahat dulu."],
      choices: [
        { id: 'c36_new', text: "Hati-hati ya. Tapi aku tadi liat status WA Rian...", nextStep: 265 }
      ]
    },
    {
      id: 265,
      statusImage: "https://picsum.photos/seed/couple_date/800/1200",
      choices: [
        { id: 'c36_reply', text: "Itu beneran kamu sama Rian?", nextStep: 27 }
      ]
    },
    {
      id: 27,
      herReply: ["Oh, udah tau ya?", "Ya udah bagus deh kalau udah tau.", "Gak perlu capek-capek sembunyi lagi.", "Dia lebih ada buat aku daripada kamu yang sibuk kerja terus."],
      choices: [
        { id: 'c37', text: "Aku kerja lembur juga buat masa depan kita Ra!", nextStep: 28 },
        { id: 'c38', text: "Jadi beneran kamu selingkuh sama Rian?", nextStep: 29 }
      ]
    },
    {
      id: 28,
      herReply: ["Buat 'kita' atau buat ego kamu?!", "Rian selalu ada pas aku butuh.", "Kamu cuma bisa nanya-nanya doang dan sibuk sendiri.", "Dah lah pokoknya jangan ganggu dulu."],
      choices: [
        { id: 'c39', text: "Tega kamu Ra...", nextStep: 29 }
      ]
    },
    {
      id: 29,
      herReply: ["Bukan tega, tapi aku nemu kenyamanan yang gak aku dapet dari kamu.", "Salah kamu sendiri yang terlalu kaku dan cuek.", "Dah lah, putus aja ya.", "Bye."],
      choices: [
        { id: 'c40', text: "(Tinggalkan pesan terakhir)", nextStep: 50 }
      ]
    },
    {
      id: 50,
      systemMsg: "Aura telah memblokir anda.",

      choices: [
         { id: 'c50_1', text: "Lanjutkan Cerita (3 Bulan Kemudian...)", nextStep: 51, isSystem: true }
      ]
    },
    {
      id: 51,
      systemMsg: "3 Bulan Kemudian...\nAnda telah bangkit dari keterpurukan.",
      herReply: ["P", "Ping", "Bisma? Apa kabar?", "Boleh ngobrol sebentar?"],
      choices: [
        { id: 'c51_1', text: "Masih berani chat? Mau apa lagi?", nextStep: 52 },
        { id: 'c51_2', text: "Ini siapa ya nomor baru?", nextStep: 52 }
      ]
    },
    {
      id: 52,
      herReply: ["Aku mau minta maaf Bisma... aku nyesel banget.", "Rian ternyata cuma main-main...", "Dia cuma manfaatin aku, sekarang aku sendirian.", "Aku baru sadar kalau cuma kamu yang tulus sama aku."],
      choices: [
        { id: 'c52_1', text: "Oh, kena karma ya? Baru inget aku sekarang?", nextStep: 53 }
      ]
    },
    {
      id: 53,
      herReply: ["Aku kangen kamu... aku beneran mau berubah.", "Boleh kita ketemu? Sekali aja.", "Aku mau minta maaf langsung.", "Please, aku masih kangen kamu."],
      choices: [
        { id: 'c53_1', text: "Maaf Ra, udah telat banget.", nextStep: 54 }
      ]
    },
    {
      id: 54,
      herReply: ["Maksudnya?", "Kamu udah punya seseorang yang baru?"],
      choices: [
        { id: 'c54_1', text: "Iya. Dia jauh lebih mengerti dan setia. Tolong jangan chat lagi.", nextStep: 55 }
      ]
    },
    {
      id: 55,
      herReply: ["Tega banget kamu Bisma...", "Jahat kamu...", "Aku beneran hancur sekarang...", "P", "Bis balas dong..."],
      gameEnd: true,
      endingType: 'good'
    }
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const addMessage = (msg: Message) => {
    setMessages(prev => [...prev, msg]);
  };

  const [isProcessing, setIsProcessing] = useState(false);

  const handleChoice = (choice: Choice) => {
    if (isProcessing || isTyping) return;
    setIsProcessing(true);
    
    if (!choice.isSystem) {
      const playerMsg: Message = {
        id: Math.random().toString(),
        sender: 'me',
        text: choice.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      addMessage(playerMsg);
    }
    
    const nextStepIdx = choice.nextStep;
    const nextStepData = story.find(s => s.id === nextStepIdx);

    setTimeout(() => {
      if (nextStepData?.statusImage) {
        setIsProcessing(false);
        setActiveStatus(nextStepData.statusImage);
        setCurrentStep(nextStepIdx);
        return;
      }

      if (nextStepData?.systemMsg) {
        const sysMsg: Message = {
          id: Math.random().toString(),
          sender: 'her',
          text: nextStepData.systemMsg,
          timestamp: '',
        };
        addMessage(sysMsg);
      }

      if (nextStepData?.herReply) {
        setIsTyping(true);
        let totalItems = nextStepData.herReply.length;
        
        nextStepData.herReply.forEach((text, index) => {
          const messageDelay = 1000 + (index * 1500);
          
          setTimeout(() => {
            const herMsg: Message = {
              id: Math.random().toString(),
              sender: 'her',
              text: text,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            
            if (text === "Sayang nanti jam 7 ya ❤️") {
               addMessage(herMsg);
               setTimeout(() => {
                 setMessages(prev => prev.map(m => m.text === "Sayang nanti jam 7 ya ❤️" ? { ...m, isDeleted: true, text: "Pesan ini telah dihapus" } : m));
               }, 1500);
            } else {
               addMessage(herMsg);
            }

            if (index === totalItems - 1) {
              setIsTyping(false);
              setIsProcessing(false);
              setCurrentStep(nextStepIdx);
              
              if (nextStepData.gameEnd) {
                setTimeout(() => {
                   setShowEnding(nextStepData.endingType || 'standard');
                }, 1000);
              }
            }
          }, messageDelay);
        });
      } else {
        setIsProcessing(false);
        setCurrentStep(nextStepIdx);
      }
    }, 600);
  };

  const EndingScreen = ({ type }: { type: 'standard' | 'secret' | 'good' }) => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute inset-0 z-50 bg-[#0F172A]/90 backdrop-blur-md flex items-center justify-center p-8"
    >
      <div className="bg-[#1e293b] border-2 border-[#334155] p-8 rounded-[30px] max-w-sm w-full text-center shadow-2xl">
        <div className={`w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center ${
            type === 'good' ? 'bg-green-500/20 text-green-500' : 
            type === 'secret' ? 'bg-red-500/20 text-red-500' : 
            'bg-gray-500/20 text-gray-400'
        }`}>
           {type === 'good' ? <CheckCheck size={32} /> : type === 'secret' ? <MoreVertical className="rotate-90" /> : <ChevronLeft />}
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">
          {type === 'good' ? 'Good Ending: Karma Menjemput' : type === 'secret' ? 'Secret Ending: Pahitnya Kebenaran' : 'Ending: Terasing'}
        </h2>
        <p className="text-gray-400 text-sm mb-8 leading-relaxed">
          {type === 'good' 
            ? "Masa lalu memang pahit, tapi Bisma berhasil bangkit. Aura mendapatkan karmanya, and Bisma telah menemukan kebahagiaan baru bersama Dara. Keputusanmu untuk tidak menoleh ke belakang adalah kemenangan sejati."
            : type === 'secret' 
            ? "Bisma berhasil mengungkap apa yang selama ini Aura sembunyikan. Rian bukan sekadar teman, and kecurigaanmu benar. Kamu mengakhiri ini dengan kepala tegak, meskipun hatimu hancur."
            : "Aura perlahan menghilang dari hidup Bisma tanpa penjelasan yang jujur. Kamu dibiarkan bertanya-tanya apa yang salah, sementara dia telah melangkah pergi jauh sebelum ini berakhir."
          }
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="w-full bg-[#075E54] hover:bg-[#064e46] text-white font-bold py-4 rounded-xl transition-all shadow-lg active:scale-95"
        >
          Mainkan Lagi
        </button>
      </div>
    </motion.div>
  );

  const StatusView = ({ imageUrl, stepId }: { imageUrl: string, stepId: number }) => {
    const step = story.find(s => s.id === stepId);
    return (
      <motion.div 
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -100 }}
        className="absolute inset-0 z-[60] bg-black flex flex-col"
      >
        <div className="absolute top-2 left-0 right-0 px-2 flex gap-1 z-50">
          <div className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 5, ease: "linear" }}
              className="h-full bg-white"
            />
          </div>
        </div>

        <div className="absolute top-6 left-4 right-4 flex items-center justify-between z-50">
          <div className="flex items-center gap-3">
            <button onClick={() => setActiveStatus(null)} className="text-white">
              <ChevronLeft size={28} />
            </button>
            <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden">
              <img src="https://picsum.photos/seed/girl/100/100" alt="Aura" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div>
              <p className="text-white text-sm font-semibold">Aura ❤️</p>
              <p className="text-white/70 text-[10px]">Hari ini 12:45</p>
            </div>
          </div>
          <div className="text-white">
            <MoreVertical size={20} />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center relative">
          <img src={imageUrl} alt="Status Content" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
          
          <div className="absolute bottom-32 left-0 right-0 px-8 text-center text-white italic text-lg drop-shadow-lg font-medium">
            "Finally happy... ❤️"
          </div>
        </div>

        <div className="p-4 bg-black/20 backdrop-blur-sm z-50">
          <div className="flex-1 flex flex-col gap-2">
            {step?.choices?.map(choice => (
              <button 
                key={choice.id}
                onClick={() => {
                  setActiveStatus(null);
                  handleChoice(choice);
                }}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/30 py-3 rounded-full text-sm font-medium transition-all active:scale-95"
              >
                Balas: "{choice.text}"
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    );
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center p-6 text-white text-center font-sans overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full space-y-8 bg-[#1e293b]/30 p-12 rounded-[40px] border-4 border-[#1e293b]"
        >
          <div className="w-24 h-24 bg-[#075E54] rounded-full mx-auto flex items-center justify-center mb-4 shadow-xl">
            <Send size={48} className="text-white fill-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Chat Terakhir</h1>
          <p className="text-gray-400 text-lg">
            Simulasi chat tentang hubungan yang perlahan memudar.
            Pilih kata-katamu dengan bijak.
          </p>
          <button 
            onClick={() => setGameStarted(true)}
            className="w-full bg-[#075E54] hover:bg-[#064e46] text-white font-bold py-4 rounded-full transition-all text-xl shadow-lg active:scale-95"
          >
            Mulai Percakapan
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4 font-sans select-none overflow-hidden">
      <div className="w-full max-w-[400px] h-[90dvh] md:h-[680px] bg-[#E5DDD5] rounded-[30px] md:rounded-[40px] border-[4px] md:border-[8px] border-[#1E293B] relative flex flex-col shadow-2xl overflow-hidden">
        {showEnding && <EndingScreen type={showEnding} />}
        
        <AnimatePresence>
          {activeStatus && <StatusView imageUrl={activeStatus} stepId={currentStep} />}
        </AnimatePresence>
        
        {/* WA Header */}
        <header className="bg-[#075E54] pt-8 pb-3 px-4 flex items-center gap-3 sticky top-0 z-20 shadow-md rounded-t-[20px] md:rounded-t-[30px]">
          <button className="text-white active:bg-white/10 p-1 rounded-full transition-colors">
            <ArrowLeft size={24} />
          </button>
          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-white overflow-hidden border border-white/20">
            <img 
              src="https://picsum.photos/seed/girl/100/100" 
              alt="Profile" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-semibold text-sm truncate leading-tight">Aura ❤️</h2>
            <p className="text-white/80 text-[10px]">
              {isTyping ? 'sedang mengetik...' : 'Online'}
            </p>
          </div>
          <div className="flex items-center gap-4 text-white/40">
            <div className="w-4 h-4 rounded-full border-2 border-white/40"></div>
            <div className="w-1 h-4 bg-white/40 rounded-full"></div>
          </div>
        </header>

        {/* Chat History */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#E5DDD5]"
        >
          <div className="flex justify-center mb-6">
            <span className="bg-[#D1E4FC] text-[10px] text-gray-600 px-3 py-1 rounded-md uppercase tracking-wider font-semibold">Hari Ini</span>
          </div>

          <AnimatePresence mode="popLayout">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
              >
                <div 
                  className={`
                    max-w-[80%] p-3 rounded-lg relative text-xs text-gray-800 shadow-sm
                    ${msg.sender === 'me' 
                      ? 'bg-[#DCF8C6] rounded-tr-none' 
                      : 'bg-white rounded-tl-none'}
                  `}
                >
                  {msg.isDeleted ? (
                    <span className="italic text-gray-400 flex items-center gap-1">
                       <span className="rotate-45 block">🚫</span> {msg.text}
                    </span>
                  ) : (
                    <span>{msg.text}</span>
                  )}
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <span className={`text-[9px] ${msg.sender === 'me' ? 'text-gray-500' : 'text-gray-400'} block`}>
                      {msg.timestamp} {msg.sender === 'me' && '✓✓'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white p-3 rounded-lg rounded-tl-none text-xs text-gray-400 italic shadow-sm">
                 sedang mengetik...
              </div>
            </motion.div>
          )}
        </div>

        {/* Choice Panel / Input */}
        <footer className="bg-gray-50 p-4 rounded-b-[20px] md:rounded-b-[30px] border-t border-gray-200">
          {story.find(s => s.id === currentStep)?.gameEnd ? (
            <div className="py-4 text-center">
              <p className="text-gray-500 text-xs mb-4 font-medium">Aura telah memblokir anda.</p>
              <button 
                onClick={() => window.location.reload()}
                className="w-full bg-[#075E54] text-white py-3 rounded-xl font-bold uppercase text-xs transition-all shadow-md active:scale-95"
              >
                Ulangi Permainan
              </button>
            </div>
          ) : (
            <>
              <p className="text-[11px] text-gray-500 mb-3 text-center font-medium uppercase tracking-wide">Pilih Balasan:</p>
              <div className="space-y-2 flex flex-col items-stretch max-h-[180px] overflow-y-auto no-scrollbar pb-2">
                <AnimatePresence mode="wait">
                  {!isTyping && !isProcessing && !activeStatus && story.find(s => s.id === currentStep)?.choices?.map((choice) => (
                    <motion.button
                      key={choice.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      onClick={() => handleChoice(choice)}
                      className="w-full bg-white border border-gray-300 p-3 rounded-xl text-left text-xs text-gray-800 hover:bg-gray-100 transition-colors shadow-sm outline-none"
                    >
                      "{choice.text}"
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
              
              <div className="flex items-center gap-2 mt-4 px-1 opacity-40 grayscale">
                <div className="flex-1 bg-white border border-gray-200 rounded-full px-4 py-2 flex items-center justify-between">
                  <span className="text-gray-400 text-xs">Pesan...</span>
                  <Camera size={18} className="text-gray-400" />
                </div>
                <div className="bg-[#075E54] w-10 h-10 rounded-full flex items-center justify-center">
                  <Mic size={20} className="text-white" />
                </div>
              </div>
            </>
          )}
        </footer>

        {/* Floating Log (Minimal decoration) */}
        <div className="absolute top-24 -right-12 w-40 bg-white/5 backdrop-blur-sm p-3 rounded-lg border border-white/10 transform rotate-12 hidden md:block">
          <p className="text-[9px] text-white/40 font-mono">DEBUG_LOG:</p>
          <p className="text-[8px] text-red-500/60 leading-tight">Incoming signal from unknown ID detected near location...</p>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
