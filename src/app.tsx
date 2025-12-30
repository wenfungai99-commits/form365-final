import React, { useState, useEffect } from 'react';
import { Send, User, Mail, MessageSquare, CheckCircle, AlertCircle, Loader2, Instagram, Star, Smile, Globe, ChevronRight, Image as ImageIcon, Lock, Download, X } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp, query, orderBy, getDocs } from 'firebase/firestore';

// ▼▼▼ 請確認這一行開頭是 const firebaseConfig = { ... }; ▼▼▼
const firebaseConfig = {
  apiKey: "AIzaSyCkE3tTx6Cw1F9W9fLATwGCHS3h6-8RHUA",
  authDomain: "studio-3e9b7.firebaseapp.com",
  projectId: "studio-3e9b7",
  storageBucket: "studio-3e9b7.firebasestorage.app",
  messagingSenderId: "886401956892",
  appId: "1:886401956892:web:bbc13826365dd3145ab3d9"
};
// ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲

// 初始化 Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'sticker-shop-v1'; // 固定的 App ID

// --- 多語言字典 ---
const translations = {
  zh: {
    langName: "繁體中文",
    title: "貼圖設計確認單",
    subtitle: "打造您的專屬角色 ✨",
    section1: "基本資料",
    nameLabel: "怎麼稱呼你呢？",
    namePlaceholder: "輸入你的大名或暱稱",
    contactTitle: "去哪裡找你？",
    contactHint: "下面三個只要選一個填寫，讓我們聯絡得到你就 OK 囉！",
    lineLabel: "Line ID",
    igLabel: "Instagram 帳號",
    emailLabel: "Email 信箱",
    section2: "貼圖內容",
    stickerNameLabel: "主角叫什麼名字？",
    stickerNamePlaceholder: "例如：小黑炭、麵包超人",
    stickerNameHint: "我們會參考這個名字來設定貼圖喔",
    storeHelpLabel: "要幫忙上架嗎？",
    storeHelpOption1: "好啊！麻煩你們了 (需要協助)",
    storeHelpOption2: "不用，我自己來 (自行上架)",
    messageLabel: "還有什麼想說的？",
    messagePlaceholder: "任何想法都可以寫在這...",
    submitButton: "GOGO！送出",
    submitting: "傳送中...",
    successTitle: "收到囉！",
    successMessage: "你的資料我們收到了，已經迫不及待要看你的創意了！",
    nextButton: "填寫下一位",
    errorMsg: "哎呀！傳送失敗了，請檢查網路連線後再試一次。",
    footer: "365 創意工作室 | 2025 Version 1.0.1",
    contactError: "請至少留下 Line、IG 或 Email 其中一種聯絡方式，不然我們找不到你喔！😭"
  },
  en: {
    langName: "English",
    title: "Sticker Design Confirmation",
    subtitle: "Create Your Unique Character ✨",
    section1: "Basic Info",
    nameLabel: "What's your name?",
    namePlaceholder: "Your name or nickname",
    contactTitle: "How to contact you?",
    contactHint: "Just fill in ONE of the following so we can reach you!",
    lineLabel: "Line ID",
    igLabel: "Instagram ID",
    emailLabel: "Email Address",
    section2: "Sticker Details",
    stickerNameLabel: "Character's Name?",
    stickerNamePlaceholder: "e.g., Little Coal, Bread Man",
    stickerNameHint: "We'll use this as a reference for the sticker set name",
    storeHelpLabel: "Need help publishing?",
    storeHelpOption1: "Yes, please help me! (Need assistance)",
    storeHelpOption2: "No thanks, I'll do it myself (Self-publish)",
    messageLabel: "Anything else?",
    messagePlaceholder: "Any other thoughts...",
    submitButton: "Let's GO! Submit",
    submitting: "Sending...",
    successTitle: "Got it!",
    successMessage: "We've received your info and can't wait to see your ideas!",
    nextButton: "Submit Another",
    errorMsg: "Oops! Sending failed. Please check your connection.",
    footer: "365 Creative Studio | 2025 Version 1.0.1",
    contactError: "Please leave at least one contact method (Line, IG, or Email) so we can reach you! 😭"
  },
  id: {
    langName: "Bahasa Indonesia",
    title: "Konfirmasi Desain Stiker",
    subtitle: "Buat Karakter Unikmu ✨",
    section1: "Info Dasar",
    nameLabel: "Siapa namamu?",
    namePlaceholder: "Nama atau panggilanmu",
    contactTitle: "Kontak",
    contactHint: "Isi SALAH SATU saja agar kami bisa menghubungimu!",
    lineLabel: "ID Line",
    igLabel: "ID Instagram",
    emailLabel: "Alamat Email",
    section2: "Detail Stiker",
    stickerNameLabel: "Nama Karakter?",
    stickerNamePlaceholder: "Contoh: Si Hitam, Manusia Roti",
    stickerNameHint: "Kami akan menggunakan ini sebagai referensi nama stiker",
    storeHelpLabel: "Butuh bantuan upload?",
    storeHelpOption1: "Ya, tolong bantu saya!",
    storeHelpOption2: "Tidak, saya bisa sendiri",
    messageLabel: "Ada tambahan?",
    messagePlaceholder: "Tulis ide lainnya di sini...",
    submitButton: "GOGO! Kirim",
    submitting: "Mengirim...",
    successTitle: "Diterima!",
    successMessage: "Data kamu sudah masuk. Kami tidak sabar melihat idemu!",
    nextButton: "Isi Lagi",
    errorMsg: "Ups! Gagal mengirim. Cek koneksi internetmu.",
    footer: "365 Creative Studio | 2025 Version 1.0.1",
    contactError: "Mohon isi setidaknya satu kontak (Line, IG, atau Email) agar kami bisa menghubungimu! 😭"
  }
};

// --- Admin Component ---
const AdminPanel = ({ onClose }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');

  // 簡易密碼驗證
  const handleLogin = (e) => {
    e.preventDefault();
    if (password === '365admin') { // 預設密碼
      setIsAuthenticated(true);
      fetchData();
    } else {
      setError('密碼錯誤');
    }
  };

  const fetchData = async () => {
    try {
      const q = query(
        collection(db, 'sticker_customers'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const items = [];
      querySnapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() });
      });
      setData(items);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError('讀取資料失敗，請確認權限或網路');
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (data.length === 0) return;

    // 定義 CSV 標頭
    const headers = ['姓名', 'Line ID', 'IG ID', 'Email', '貼圖主角', '協助上架', '備註', '語言', '填寫時間'];
    
    // 轉換資料為 CSV 格式
    const csvContent = [
      headers.join(','),
      ...data.map(item => {
        const date = item.createdAt ? new Date(item.createdAt.seconds * 1000).toLocaleString() : '';
        return [
          `"${item.name || ''}"`,
          `"${item.lineId || ''}"`,
          `"${item.igId || ''}"`,
          `"${item.email || ''}"`,
          `"${item.stickerName || ''}"`,
          `"${item.storeHelp || ''}"`,
          `"${(item.message || '').replace(/"/g, '""')}"`, // 處理備註中的引號
          `"${item.language || ''}"`,
          `"${date}"`
        ].join(',');
      })
    ].join('\n');

    // 建立下載連結 (加入 BOM 解決 Excel 中文亂碼)
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `貼圖客戶資料_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
            <X className="w-6 h-6" />
          </button>
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">管理員登入</h3>
            <p className="text-sm text-slate-500">請輸入後台管理密碼</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-400 outline-none"
              placeholder="Password"
              autoFocus
            />
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button type="submit" className="w-full bg-slate-800 text-white py-3 rounded-xl font-bold hover:bg-slate-700 transition-colors">
              登入
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-5xl h-[80vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <DatabaseIcon className="w-5 h-5 text-blue-600" />
                客戶資料列表 ({data.length})
            </h3>
          </div>
          <div className="flex gap-3">
             <button 
                onClick={downloadCSV}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-bold text-sm shadow-sm"
             >
                <Download className="w-4 h-4" />
                下載 Excel
             </button>
             <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                <X className="w-6 h-6" />
             </button>
          </div>
        </div>
        
        {/* Table */}
        <div className="flex-1 overflow-auto p-0">
            {loading ? (
                <div className="flex items-center justify-center h-full text-slate-400 gap-2">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    讀取中...
                </div>
            ) : data.length === 0 ? (
                <div className="flex items-center justify-center h-full text-slate-400">
                    尚無資料
                </div>
            ) : (
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b">時間</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b">姓名</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b">聯絡方式</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b">貼圖主角</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b">需求</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b w-1/3">備註</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {data.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-4 text-sm text-slate-500 whitespace-nowrap">
                                    {item.createdAt ? new Date(item.createdAt.seconds * 1000).toLocaleDateString() : '-'}
                                </td>
                                <td className="p-4 text-sm font-bold text-slate-700">{item.name}</td>
                                <td className="p-4 text-sm text-slate-600">
                                    {item.lineId && <div className="flex items-center gap-1 text-green-600"><span className="text-xs font-bold border border-green-200 px-1 rounded">Line</span> {item.lineId}</div>}
                                    {item.igId && <div className="flex items-center gap-1 text-pink-600 mt-1"><span className="text-xs font-bold border border-pink-200 px-1 rounded">IG</span> {item.igId}</div>}
                                    {item.email && <div className="flex items-center gap-1 text-blue-600 mt-1"><span className="text-xs font-bold border border-blue-200 px-1 rounded">Mail</span> {item.email}</div>}
                                </td>
                                <td className="p-4 text-sm text-slate-700">{item.stickerName}</td>
                                <td className="p-4 text-sm">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${item.storeHelp === '需要' ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-600'}`}>
                                        {item.storeHelp === '需要' ? '需協助上架' : '自行上架'}
                                    </span>
                                </td>
                                <td className="p-4 text-sm text-slate-500 break-words max-w-xs">{item.message}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
      </div>
    </div>
  );
};

// 簡單的資料庫 Icon
const DatabaseIcon = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
);

export default function CustomerFormApp() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('idle');
  const [lang, setLang] = useState('zh'); 
  const t = translations[lang];

  // Admin State
  const [showAdmin, setShowAdmin] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    lineId: '',
    igId: '',
    stickerName: '',
    storeHelp: '需要',
    message: ''
  });

  // --- Auth Setup ---
  useEffect(() => {
    const initAuth = async () => {
      try {
          await signInAnonymously(auth);
      } catch (error) {
        console.error("Auth error:", error);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // --- Handlers ---
  const toggleLang = () => {
    const langs = ['zh', 'en', 'id'];
    const currentIndex = langs.indexOf(lang);
    const nextIndex = (currentIndex + 1) % langs.length;
    setLang(langs[nextIndex]);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("系統連線中，請稍後再試");
      return;
    }

    if (!formData.email && !formData.lineId && !formData.igId) {
      alert(t.contactError);
      return;
    }

    setSubmitting(true);
    setSubmitStatus('idle');

    try {
      const collectionRef = collection(db, 'sticker_customers');
      
      await addDoc(collectionRef, {
        ...formData,
        userId: user.uid,
        language: lang,
        createdAt: serverTimestamp(),
        deviceInfo: navigator.userAgent
      });

      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        lineId: '',
        igId: '',
        stickerName: '',
        storeHelp: '需要',
        message: ''
      });
    } catch (error) {
      console.error("Error adding document: ", error);
      setSubmitStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitStatus('idle');
  };

  // 秘密觸發後台: 連續點擊 Footer 5次
  const handleSecretTrigger = () => {
    setClickCount(prev => {
        const newCount = prev + 1;
        if (newCount === 5) {
            setShowAdmin(true);
            return 0;
        }
        return newCount;
    });
    // 2秒沒繼續點就歸零
    setTimeout(() => setClickCount(0), 2000);
  };

  // --- Render ---

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pink-50">
        <Loader2 className="w-10 h-10 animate-spin text-pink-500" />
      </div>
    );
  }

  // Success View
  if (submitStatus === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-200 via-purple-200 to-indigo-300 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-8 text-center border border-white/60">
          <div className="w-20 h-20 bg-gradient-to-tr from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg transform rotate-3 hover:scale-110 transition-transform duration-500 cursor-pointer">
            <CheckCircle className="w-10 h-10 text-white animate-bounce" />
          </div>
          <h2 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">{t.successTitle}</h2>
          <p className="text-slate-600 mb-8 font-medium">{t.successMessage}</p>
          <button 
            onClick={handleReset}
            className="group w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-bold py-4 px-6 rounded-2xl transition-all transform hover:scale-[1.02] shadow-xl flex items-center justify-center gap-2"
          >
            <Smile className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            {t.nextButton}
          </button>
        </div>
      </div>
    );
  }

  // Form View
  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center py-10 px-4 sm:px-6 lg:px-8 font-sans relative overflow-x-hidden">
      {/* Admin Panel Modal */}
      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
      
      {/* 背景遮罩 */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-500/30 via-purple-500/30 to-indigo-500/30 backdrop-blur-[2px]"></div>
      
      {/* Floating Language Switcher */}
      <button 
        onClick={toggleLang}
        className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-white/30 hover:bg-white/50 backdrop-blur-md p-2 pl-3 pr-4 rounded-full text-white transition-all border border-white/40 shadow-lg group hover:scale-105"
      >
        <Globe className="w-5 h-5 group-hover:rotate-[360deg] transition-transform duration-700 ease-in-out" />
        <span className="text-xs font-bold tracking-wide">{t.langName}</span>
      </button>

      <div className="max-w-3xl mx-auto relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col items-center justify-center mb-8">
            <div className="relative group cursor-pointer">
                {/* Logo Container */}
                <div className="w-28 h-28 bg-white rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.3)] flex items-center justify-center p-1 border-4 border-white transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 relative z-10">
                    <img 
                      src="https://ik.imagekit.io/365cstudio/365%20LOGO.png" 
                      alt="365 Logo" 
                      className="w-full h-full object-contain rounded-full"
                    />
                </div>
            </div>
            
            {/* Logo 下方文字 */}
            <div className="mt-[-10px] bg-white text-slate-800 px-6 py-1.5 rounded-full shadow-[0_4px_10px_rgba(0,0,0,0.15)] z-20 transform -rotate-1 hover:rotate-0 hover:scale-105 transition-all duration-300 border border-slate-100 cursor-default">
              <p className="font-bold text-sm tracking-widest uppercase font-serif">
                365 創意工作室
              </p>
            </div>

            <h1 className="text-4xl sm:text-5xl font-black text-white drop-shadow-lg tracking-wide mb-2 mt-6 text-center hover:scale-105 transition-transform duration-300">
                {t.title}
            </h1>
            <p className="text-white font-medium text-lg bg-white/20 px-6 py-1.5 rounded-full backdrop-blur-md border border-white/30 text-center shadow-sm">
                {t.subtitle}
            </p>
        </div>

        {/* Main Form Card - Removed overflow-hidden for sticker popout */}
        <div className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/60 relative">
          
          {/* --- 右上角貼圖區 (再往上移) --- */}
          {/* 位置調整：sm:-top-20 改為 sm:-top-32 (再往上移)
              手機版：-top-10 改為 -top-16
          */}
          <div className="absolute -top-16 -right-2 sm:-top-32 sm:-right-8 z-20 transform rotate-12 hover:rotate-0 hover:scale-110 active:scale-95 transition-all duration-300 ease-in-out cursor-pointer">
             <div className="w-36 h-36 sm:w-[280px] sm:h-[280px] flex items-center justify-center">
                <img 
                    src="https://ik.imagekit.io/365cstudio/%E5%A4%AA%E6%A3%92%E4%BA%86.png" 
                    alt="Sticker Decoration"
                    className="w-full h-full object-contain drop-shadow-2xl opacity-95"
                />
             </div>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8 relative z-10">
            
            {/* Section 1: 基本聯絡 */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-2 group">
                <div className="p-2.5 bg-gradient-to-br from-pink-400 to-rose-400 rounded-2xl text-white shadow-md transform -rotate-3 group-hover:rotate-12 group-hover:scale-110 transition-transform duration-300">
                    <User className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">{t.section1}</h3>
              </div>
              
              <div className="space-y-2 max-w-[70%]"> 
                <label htmlFor="name" className="text-sm font-bold text-slate-700 ml-1">
                  {t.nameLabel} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t.namePlaceholder}
                  className="w-full px-5 py-3 bg-white/60 border border-white/50 rounded-2xl focus:ring-4 focus:ring-pink-200/50 focus:border-pink-300 outline-none transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-inner hover:bg-white/80"
                />
              </div>

              {/* 聯絡方式區塊 */}
              <div className="bg-white/40 rounded-3xl p-6 border border-white/50 shadow-sm mt-4 hover:bg-white/50 transition-colors duration-300">
                <div className="flex flex-col mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <span className="text-base font-bold text-slate-800">{t.contactTitle}</span>
                            <span className="text-[10px] bg-slate-800 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider hover:scale-110 transition-transform">Pick 1</span>
                        </div>
                    </div>
                    {/* 提示文字 */}
                    <div className="flex items-start gap-2 text-slate-600 text-xs bg-yellow-50/80 p-2.5 rounded-xl border border-yellow-100/50 hover:scale-[1.02] transition-transform">
                        <CheckCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                        <p className="font-medium">{t.contactHint}</p>
                    </div>
                </div>
                
                <div className="space-y-4">
                    <div className="group/input">
                        <label htmlFor="lineId" className="text-xs font-bold text-slate-500 ml-1 mb-1 block group-focus-within/input:text-green-600 transition-colors">
                            {t.lineLabel}
                        </label>
                        <div className="relative">
                            <div className="absolute left-4 top-3.5 w-5 h-5 bg-[#06C755] text-white rounded-md text-[10px] font-black flex items-center justify-center transform group-hover/input:scale-125 group-hover/input:rotate-12 transition-transform duration-300 cursor-default">L</div>
                            <input
                            type="text"
                            id="lineId"
                            name="lineId"
                            value={formData.lineId}
                            onChange={handleChange}
                            placeholder="Line ID"
                            className="w-full pl-12 pr-5 py-3 bg-white/80 border border-transparent rounded-xl focus:ring-4 focus:ring-green-100 focus:bg-white outline-none transition-all font-medium text-slate-700 hover:bg-white"
                            />
                        </div>
                    </div>

                    <div className="group/input">
                        <label htmlFor="igId" className="text-xs font-bold text-slate-500 ml-1 mb-1 block group-focus-within/input:text-pink-600 transition-colors">
                            {t.igLabel}
                        </label>
                        <div className="relative">
                            <div className="absolute left-4 top-3.5 flex items-center justify-center">
                                <Instagram className="w-5 h-5 text-pink-500 transform group-hover/input:scale-125 group-hover/input:-rotate-12 transition-transform duration-300" />
                            </div>
                            <input
                            type="text"
                            id="igId"
                            name="igId"
                            value={formData.igId}
                            onChange={handleChange}
                            placeholder="@your_instagram"
                            className="w-full pl-12 pr-5 py-3 bg-white/80 border border-transparent rounded-xl focus:ring-4 focus:ring-pink-100 focus:bg-white outline-none transition-all font-medium text-slate-700 hover:bg-white"
                            />
                        </div>
                    </div>

                    <div className="group/input">
                        <label htmlFor="email" className="text-xs font-bold text-slate-500 ml-1 mb-1 block group-focus-within/input:text-blue-600 transition-colors">
                            {t.emailLabel}
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-3.5 w-5 h-5 text-blue-500 transform group-hover/input:scale-125 group-hover/input:rotate-12 transition-transform duration-300" />
                            <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="example@mail.com"
                            className="w-full pl-12 pr-5 py-3 bg-white/80 border border-transparent rounded-xl focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium text-slate-700 hover:bg-white"
                            />
                        </div>
                    </div>
                </div>
              </div>

            </div>

            <div className="border-t border-slate-200/50 my-6"></div>

            {/* Section 2: 貼圖需求 */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-2 group">
                 <div className="p-2.5 bg-gradient-to-br from-purple-400 to-indigo-400 rounded-2xl text-white shadow-md transform rotate-2 group-hover:rotate-[360deg] transition-transform duration-700 ease-out">
                    <Star className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">{t.section2}</h3>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                 <div className="space-y-2">
                  <label htmlFor="stickerName" className="text-sm font-bold text-slate-700 ml-1">
                    {t.stickerNameLabel}
                  </label>
                  <input
                    type="text"
                    id="stickerName"
                    name="stickerName"
                    value={formData.stickerName}
                    onChange={handleChange}
                    placeholder={t.stickerNamePlaceholder}
                    className="w-full px-5 py-3 bg-white/60 border border-white/50 rounded-2xl focus:ring-4 focus:ring-purple-200/50 focus:border-purple-300 outline-none transition-all font-medium text-slate-800 shadow-inner hover:bg-white/80"
                  />
                  <p className="text-xs text-slate-500 px-1 opacity-70">※ {t.stickerNameHint}</p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="storeHelp" className="text-sm font-bold text-slate-700 ml-1">
                    {t.storeHelpLabel}
                  </label>
                  <div className="relative group/select">
                    <select
                        id="storeHelp"
                        name="storeHelp"
                        value={formData.storeHelp}
                        onChange={handleChange}
                        className="w-full px-5 py-3 bg-white/60 border border-white/50 rounded-2xl focus:ring-4 focus:ring-purple-200/50 focus:border-purple-300 outline-none transition-all font-medium text-slate-800 appearance-none shadow-inner hover:bg-white/80 cursor-pointer"
                    >
                        <option value="需要">{t.storeHelpOption1}</option>
                        <option value="不用">{t.storeHelpOption2}</option>
                    </select>
                    <div className="absolute right-4 top-3.5 pointer-events-none text-slate-500">
                        <ChevronRight className="w-5 h-5 rotate-90 group-hover/select:translate-y-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
                
              <div className="space-y-2 group/input">
                <label htmlFor="message" className="text-sm font-bold text-slate-700 ml-1">
                  {t.messageLabel}
                </label>
                <div className="relative">
                  <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-slate-400 transform group-hover/input:scale-125 group-hover/input:-rotate-12 transition-transform duration-300" />
                  <textarea
                    id="message"
                    name="message"
                    rows="4"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder={t.messagePlaceholder}
                    className="w-full pl-12 pr-5 py-3 bg-white/60 border border-white/50 rounded-2xl focus:ring-4 focus:ring-purple-200/50 focus:border-purple-300 outline-none transition-all font-medium text-slate-800 resize-none shadow-inner hover:bg-white/80"
                  />
                </div>
              </div>
            </div>

            {/* Error Message */}
            {submitStatus === 'error' && (
              <div className="bg-rose-50/80 backdrop-blur-sm text-rose-600 p-4 rounded-xl flex items-center gap-3 text-sm font-bold animate-pulse border border-rose-100">
                <AlertCircle className="w-5 h-5" />
                {t.errorMsg}
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={submitting}
                className={`
                  group w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl text-white font-bold text-lg tracking-wide
                  transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-pink-500/30 transform
                  ${submitting 
                    ? 'bg-slate-400/50 cursor-not-allowed scale-95' 
                    : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 hover:-translate-y-1 active:translate-y-0'}
                `}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    {t.submitting}
                  </>
                ) : (
                  <>
                    <Send className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
                    {t.submitButton}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
        
        <div className="text-center mt-8">
            {/* 觸發秘密開關：點擊 Footer 區域 */}
            <p 
                onClick={handleSecretTrigger}
                className="text-white/60 text-sm font-medium tracking-wider hover:text-white transition-colors cursor-pointer select-none"
            >
                {t.footer}
            </p>
        </div>
      </div>
    </div>
  );
}