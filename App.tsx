import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  BookOpen, 
  Trophy, 
  Gamepad2, 
  User as UserIcon, 
  Lock, 
  CheckCircle, 
  Share2, 
  Menu, 
  X, 
  ChevronRight,
  ChevronLeft,
  Star,
  Sparkles,
  LogOut,
  RefreshCw,
  ChevronDown
} from 'lucide-react';
import { User, UserStatus, View, Challenge, QuizQuestion, BibleBook } from './types';
import { APP_NAME, TRIAL_DAYS, SUBSCRIPTION_PRICE, BIBLE_BOOKS, INITIAL_CHALLENGES, BADGES } from './constants';
import { GoldButton } from './components/GoldButton';
import { generateVerseExplanation, generateDailyQuiz, generateBibleContent } from './services/geminiService';

// --- Sub-Components for specific views ---

// 1. Auth View
const AuthView: React.FC<{ onLogin: (u: User) => void }> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate Auth
    const newUser: User = {
      id: Date.now().toString(),
      name: name || email.split('@')[0],
      email,
      createdAt: Date.now(),
      status: UserStatus.TRIAL,
      xp: 0,
      badges: [],
      invitedCount: 0,
      completedDailyChallenge: false,
      bookmarks: []
    };
    
    // Persist to localstorage
    localStorage.setItem('lumen_user', JSON.stringify(newUser));
    onLogin(newUser);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[url('https://images.unsplash.com/photo-1620216489020-d2407a47a271?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center relative">
      <div className="absolute inset-0 bg-emerald-950/90 backdrop-blur-sm"></div>
      
      <div className="relative z-10 w-full max-w-md p-8 bg-emerald-900/40 border border-gold-500/30 rounded-2xl backdrop-blur-md shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="font-serif text-4xl text-gold-400 mb-2 tracking-widest">{APP_NAME}</h1>
          <p className="text-emerald-100/80 italic">Sua jornada espiritual começa aqui.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {isRegistering && (
            <input
              type="text"
              placeholder="Seu Nome"
              className="w-full bg-emerald-950/50 border border-gold-500/30 rounded-lg px-4 py-3 text-emerald-50 placeholder-emerald-500/50 focus:outline-none focus:border-gold-500 transition-colors"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="E-mail"
            className="w-full bg-emerald-950/50 border border-gold-500/30 rounded-lg px-4 py-3 text-emerald-50 placeholder-emerald-500/50 focus:outline-none focus:border-gold-500 transition-colors"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Senha"
            className="w-full bg-emerald-950/50 border border-gold-500/30 rounded-lg px-4 py-3 text-emerald-50 placeholder-emerald-500/50 focus:outline-none focus:border-gold-500 transition-colors"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <GoldButton fullWidth type="submit">
            {isRegistering ? 'Iniciar Jornada' : 'Entrar no Santuário'}
          </GoldButton>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-gold-400/80 hover:text-gold-300 text-sm underline decoration-gold-500/30 underline-offset-4"
          >
            {isRegistering ? 'Já possui uma conta? Entre.' : 'Ainda não tem conta? Cadastre-se.'}
          </button>
        </div>
      </div>
    </div>
  );
};

// 2. Paywall View
const PaywallView: React.FC<{ onSubscribe: () => void }> = ({ onSubscribe }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-900 via-black to-emerald-950 opacity-90"></div>
      <div className="relative z-10 max-w-lg w-full p-8 text-center">
        <div className="w-20 h-20 mx-auto bg-gold-500 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(212,175,55,0.4)] animate-pulse-slow">
          <Lock className="w-10 h-10 text-emerald-900" />
        </div>
        <h2 className="font-serif text-3xl text-gold-100 mb-4">O Período de Graça Terminou</h2>
        <p className="text-gray-300 mb-8 leading-relaxed">
          Para continuar acessando a sabedoria ilimitada das escrituras, desafios diários e recompensas espirituais, torne-se um membro premium.
        </p>
        
        <div className="bg-emerald-800/30 border border-gold-500/30 p-6 rounded-xl mb-8 backdrop-blur-sm">
          <ul className="text-left space-y-3 mb-6">
            {['Acesso ilimitado à Bíblia com IA', 'Desafios e Medalhas Exclusivas', 'Quiz Bíblico Infinito', 'Sem anúncios'].map((item, i) => (
              <li key={i} className="flex items-center text-emerald-100">
                <CheckCircle className="w-5 h-5 text-gold-500 mr-3" />
                {item}
              </li>
            ))}
          </ul>
          <div className="text-3xl font-serif text-gold-400 font-bold mb-1">{SUBSCRIPTION_PRICE}</div>
          <div className="text-sm text-gray-400">Pagamento único / mês</div>
        </div>

        <GoldButton fullWidth onClick={onSubscribe} className="text-lg py-4">
          Ativar Acesso Premium
        </GoldButton>
        <button className="mt-4 text-gray-500 text-sm hover:text-gray-300">
          Já sou assinante (Restaurar compra)
        </button>
      </div>
    </div>
  );
};

// 3. Home Dashboard
const DashboardView: React.FC<{ 
  user: User, 
  onNavigate: (v: View) => void,
  verse: { text: string, ref: string },
  aiExplanation: string,
  loadingAi: boolean
}> = ({ user, onNavigate, verse, aiExplanation, loadingAi }) => {
  return (
    <div className="space-y-8 pb-24 animate-fade-in">
      {/* Hero / Verse of Day */}
      <section className="relative overflow-hidden rounded-3xl bg-emerald-900 border border-gold-500/20 shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold-500/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
        <div className="p-6 md:p-10 relative z-10">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold tracking-[0.2em] text-gold-500 uppercase">Versículo do Dia</span>
            <Share2 className="w-5 h-5 text-emerald-300 cursor-pointer hover:text-gold-400" />
          </div>
          <h2 className="font-serif text-2xl md:text-3xl text-white leading-relaxed mb-4">
            "{verse.text}"
          </h2>
          <p className="text-gold-400 font-serif italic text-right mb-6">— {verse.ref}</p>
          
          {/* AI Integration */}
          <div className="bg-emerald-950/50 rounded-xl p-4 border-l-4 border-gold-600">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <h3 className="text-sm font-bold text-emerald-200">Reflexão Gemini</h3>
            </div>
            {loadingAi ? (
              <p className="text-sm text-gray-400 animate-pulse">Buscando sabedoria...</p>
            ) : (
              <p className="text-sm text-gray-300 leading-relaxed">{aiExplanation}</p>
            )}
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => onNavigate('BIBLE')}
          className="group p-6 bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-2xl border border-emerald-700 hover:border-gold-500/50 transition-all shadow-lg hover:shadow-gold-500/10 text-left"
        >
          <div className="w-12 h-12 rounded-full bg-emerald-950 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <BookOpen className="w-6 h-6 text-gold-400" />
          </div>
          <h3 className="font-serif text-lg text-white mb-1">Ler a Bíblia</h3>
          <p className="text-xs text-emerald-300">Continue de onde parou</p>
        </button>

        <button 
           onClick={() => onNavigate('CHALLENGES')}
           className="group p-6 bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-2xl border border-emerald-700 hover:border-gold-500/50 transition-all shadow-lg hover:shadow-gold-500/10 text-left"
        >
          <div className="w-12 h-12 rounded-full bg-emerald-950 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Trophy className="w-6 h-6 text-gold-400" />
          </div>
          <h3 className="font-serif text-lg text-white mb-1">Desafios</h3>
          <div className="flex items-center text-xs text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-gold-500 mr-2 animate-pulse"></span>
            3 tarefas pendentes
          </div>
        </button>
      </div>

      {/* Games Teaser */}
      <div onClick={() => onNavigate('QUIZ')} className="cursor-pointer bg-gradient-to-r from-purple-900/40 to-emerald-900/40 rounded-2xl p-6 border border-white/5 flex items-center justify-between hover:bg-white/5 transition-colors">
        <div>
          <h3 className="font-serif text-xl text-white mb-2 flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-gold-400" />
            Quiz Bíblico
          </h3>
          <p className="text-sm text-gray-400">Teste seus conhecimentos e ganhe XP</p>
        </div>
        <ChevronRight className="text-gray-500" />
      </div>

      {/* User Progress Strip */}
      <div className="bg-black/20 rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gold-600 flex items-center justify-center text-emerald-950 font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-bold text-white">Nível {Math.floor(user.xp / 100) + 1}</p>
            <p className="text-xs text-gold-500">{user.xp} XP</p>
          </div>
        </div>
        <div className="flex gap-1">
           {user.badges.slice(0,3).map((b, i) => (
             <Star key={i} className="w-4 h-4 text-gold-500 fill-gold-500" />
           ))}
        </div>
      </div>
    </div>
  );
};

// 4. Bible Reader (Pagination Version for Reliability)
const BibleReader: React.FC = () => {
  const [selectedBook, setSelectedBook] = useState<BibleBook | null>(null);
  const [currentChapter, setCurrentChapter] = useState(1);
  const [chapterContent, setChapterContent] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  
  // To scroll to top on change
  const contentRef = useRef<HTMLDivElement>(null);

  const selectBook = (book: BibleBook) => {
    setSelectedBook(book);
    setCurrentChapter(1);
    fetchChapter(book.name, 1);
  };

  const fetchChapter = async (bookName: string, chapter: number) => {
    setLoading(true);
    setError(false);
    setChapterContent("");
    
    // Scroll top immediately
    if (contentRef.current) contentRef.current.scrollTop = 0;
    
    const text = await generateBibleContent(bookName, chapter);
    setChapterContent(text);
    setLoading(false);
    
    if (text.includes("indisponível") || text.includes("Erro")) {
        setError(true);
    }
  };

  const handleNext = () => {
    if (selectedBook && currentChapter < selectedBook.chapters) {
        const next = currentChapter + 1;
        setCurrentChapter(next);
        fetchChapter(selectedBook.name, next);
    }
  };

  const handlePrev = () => {
    if (selectedBook && currentChapter > 1) {
        const prev = currentChapter - 1;
        setCurrentChapter(prev);
        fetchChapter(selectedBook.name, prev);
    }
  };

  if (!selectedBook) {
    return (
      <div className="space-y-4 animate-fade-in pb-20">
        <h2 className="font-serif text-2xl text-gold-400 text-center mb-6 sticky top-0 bg-[#051812] py-4 z-10 border-b border-emerald-900/50 shadow-lg">Livros Sagrados</h2>
        
        <div className="mb-4">
          <h3 className="text-sm uppercase tracking-widest text-emerald-500 mb-2 font-bold px-1 sticky top-16 bg-[#051812] py-2 z-10">Antigo Testamento</h3>
          <div className="grid grid-cols-2 gap-3">
            {BIBLE_BOOKS.filter(b => b.testament === 'Old').map((book) => (
              <button 
                key={book.name}
                onClick={() => selectBook(book)}
                className="p-4 bg-emerald-900/30 border border-emerald-800 rounded-lg text-center hover:bg-emerald-800 hover:border-gold-500/30 transition-all hover:scale-[1.02]"
              >
                <span className="block font-serif text-emerald-100 font-medium">{book.name}</span>
                <span className="text-[10px] text-emerald-500">{book.chapters} Capítulos</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm uppercase tracking-widest text-emerald-500 mb-2 font-bold px-1 sticky top-16 bg-[#051812] py-2 z-10">Novo Testamento</h3>
          <div className="grid grid-cols-2 gap-3">
            {BIBLE_BOOKS.filter(b => b.testament === 'New').map((book) => (
              <button 
                key={book.name}
                onClick={() => selectBook(book)}
                className="p-4 bg-emerald-900/30 border border-emerald-800 rounded-lg text-center hover:bg-emerald-800 hover:border-gold-500/30 transition-all hover:scale-[1.02]"
              >
                <span className="block font-serif text-emerald-100 font-medium">{book.name}</span>
                <span className="text-[10px] text-emerald-500">{book.chapters} Capítulos</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 animate-fade-in h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 bg-emerald-950/90 sticky top-0 p-4 z-30 border-b border-white/10 backdrop-blur-md -mx-4 px-4 shadow-lg">
        <button onClick={() => setSelectedBook(null)} className="text-emerald-300 hover:text-white flex items-center gap-1 transition-colors">
          &larr; <span className="text-sm font-bold">LIVROS</span>
        </button>
        <div className="flex flex-col items-center">
            <h2 className="font-serif text-lg md:text-xl text-gold-400 font-bold">{selectedBook.name}</h2>
            <span className="text-[10px] uppercase tracking-widest text-emerald-400">Capítulo {currentChapter}</span>
        </div>
        <div className="w-10"></div> {/* Spacer for center alignment */}
      </div>

      <div ref={contentRef} className="prose prose-invert max-w-none font-serif text-lg leading-loose text-gray-200 p-2 min-h-[50vh] overflow-y-auto">
         {loading ? (
             <div className="flex flex-col items-center justify-center h-64 gap-4">
                 <div className="relative">
                   <div className="absolute inset-0 bg-gold-500 blur-lg opacity-20 animate-pulse"></div>
                   <Sparkles className="relative w-12 h-12 text-gold-500 animate-spin" />
                 </div>
                 <p className="text-sm text-gold-400 uppercase tracking-widest animate-pulse">Buscando as Escrituras...</p>
             </div>
         ) : (
            <div className="animate-fade-in">
                 <div className="flex items-center gap-4 mb-8 mt-4 justify-center">
                    <div className="h-px bg-gold-500/30 w-12"></div>
                    <span className="text-gold-500 text-2xl font-serif font-bold">{currentChapter}</span>
                    <div className="h-px bg-gold-500/30 w-12"></div>
                 </div>

                 <div className="whitespace-pre-wrap mb-12">
                    {chapterContent.split('\n').map((line, idx) => {
                        const trimmed = line.trim();
                        if (!trimmed) return null;
                        const isVerse = /^\d+/.test(trimmed);
                        return (
                          <p key={idx} className={`mb-6 pl-2 ${isVerse ? 'text-gray-100' : 'italic text-gray-400 text-sm'}`}>
                            {trimmed}
                          </p>
                        );
                    })}
                 </div>

                 {error && (
                     <div className="text-center py-8">
                         <p className="text-red-300 mb-4">Houve um problema ao carregar o texto sagrado.</p>
                         <GoldButton onClick={() => fetchChapter(selectedBook.name, currentChapter)}>
                            <RefreshCw className="w-4 h-4 mr-2" /> Tentar Novamente
                         </GoldButton>
                     </div>
                 )}

                 {/* Navigation Buttons */}
                 <div className="flex gap-4 mt-8 pt-8 border-t border-emerald-900/50">
                     <button 
                        onClick={handlePrev}
                        disabled={currentChapter <= 1}
                        className={`flex-1 py-4 rounded-lg flex items-center justify-center gap-2 font-serif transition-all ${currentChapter <= 1 ? 'opacity-30 cursor-not-allowed' : 'bg-emerald-900/50 hover:bg-emerald-800 text-emerald-200 hover:text-white border border-emerald-800 hover:border-gold-500/30'}`}
                     >
                        <ChevronLeft className="w-5 h-5" /> Anterior
                     </button>
                     
                     <button 
                        onClick={handleNext}
                        disabled={currentChapter >= selectedBook.chapters}
                        className={`flex-1 py-4 rounded-lg flex items-center justify-center gap-2 font-serif transition-all ${currentChapter >= selectedBook.chapters ? 'opacity-30 cursor-not-allowed' : 'bg-gold-500 text-emerald-950 font-bold hover:bg-gold-400 shadow-lg hover:shadow-gold-500/20'}`}
                     >
                        Próximo <ChevronRight className="w-5 h-5" />
                     </button>
                 </div>
            </div>
         )}
      </div>
    </div>
  );
};

// 5. Quiz View
const QuizView: React.FC<{ user: User, onXPUpdate: (amount: number) => void }> = ({ user, onXPUpdate }) => {
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const startQuiz = async (difficulty: 'easy' | 'medium' | 'hard') => {
    setLoading(true);
    const qs = await generateDailyQuiz(difficulty);
    if (qs.length > 0) {
      setQuestions(qs);
      setStarted(true);
    }
    setLoading(false);
  };

  const handleAnswer = (optionIndex: number) => {
    setSelectedOption(optionIndex);
    setTimeout(() => {
      if (optionIndex === questions[currentIndex].correctIndex) {
        setScore(s => s + 1);
      }
      
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(c => c + 1);
        setSelectedOption(null);
      } else {
        setFinished(true);
        onXPUpdate(score * 10 + (optionIndex === questions[currentIndex].correctIndex ? 10 : 0));
      }
    }, 1500);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6">
        <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gold-100 font-serif">O Oráculo está preparando suas perguntas...</p>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="text-center py-10 animate-fade-in">
        <Trophy className="w-20 h-20 text-gold-500 mx-auto mb-6" />
        <h2 className="text-3xl font-serif text-white mb-2">Quiz Completo!</h2>
        <p className="text-emerald-300 text-lg mb-6">Você acertou {score} de {questions.length}</p>
        <GoldButton onClick={() => { setFinished(false); setStarted(false); setQuestions([]); setScore(0); setCurrentIndex(0); }}>
          Voltar ao Menu
        </GoldButton>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="space-y-6 pb-20 animate-fade-in">
        <div className="text-center mb-8">
          <h2 className="font-serif text-3xl text-gold-400 mb-2">Desafio do Conhecimento</h2>
          <p className="text-gray-400">Escolha sua dificuldade para começar.</p>
        </div>
        
        {['easy', 'medium', 'hard'].map((diff) => (
           <button 
             key={diff}
             onClick={() => startQuiz(diff as any)}
             className="w-full p-6 rounded-xl border border-emerald-700 bg-emerald-900/40 hover:bg-emerald-800 hover:border-gold-500 transition-all flex items-center justify-between group"
           >
             <div className="text-left">
               <h3 className="font-serif text-xl text-white capitalize">
                 {diff === 'easy' ? 'Iniciante' : diff === 'medium' ? 'Discípulo' : 'Profeta'}
               </h3>
               <p className="text-sm text-emerald-400">
                 {diff === 'easy' ? 'Perguntas básicas' : diff === 'medium' ? 'Histórias e detalhes' : 'Teologia profunda'}
               </p>
             </div>
             <ChevronRight className="text-emerald-600 group-hover:text-gold-500" />
           </button>
        ))}
      </div>
    );
  }

  const q = questions[currentIndex];

  return (
    <div className="pb-24 animate-fade-in">
      <div className="flex justify-between text-xs text-gold-500 mb-4 uppercase tracking-wider">
        <span>Questão {currentIndex + 1}/{questions.length}</span>
        <span>XP Potencial: {(questions.length - currentIndex) * 10}</span>
      </div>
      
      <div className="bg-emerald-900/50 p-6 rounded-2xl border border-gold-500/20 mb-6">
        <h3 className="text-xl font-serif text-white leading-relaxed">{q.question}</h3>
      </div>

      <div className="space-y-3">
        {q.options.map((opt, idx) => {
          const isSelected = selectedOption === idx;
          const isCorrect = idx === q.correctIndex;
          const showResult = selectedOption !== null;
          
          let btnClass = "w-full p-4 rounded-xl border text-left transition-all ";
          
          if (showResult) {
             if (isCorrect) btnClass += "bg-green-900/60 border-green-500 text-green-100";
             else if (isSelected) btnClass += "bg-red-900/60 border-red-500 text-red-100";
             else btnClass += "bg-emerald-950/50 border-emerald-800 opacity-50";
          } else {
             btnClass += "bg-emerald-950/50 border-emerald-800 hover:border-gold-500 hover:bg-emerald-900 text-gray-200";
          }

          return (
            <button 
              key={idx} 
              disabled={selectedOption !== null}
              onClick={() => handleAnswer(idx)}
              className={btnClass}
            >
              {opt}
            </button>
          );
        })}
      </div>
      
      {selectedOption !== null && (
        <div className="mt-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
          <p className="text-sm text-blue-200"><span className="font-bold">Explicação:</span> {q.explanation}</p>
        </div>
      )}
    </div>
  );
};

// 6. Profile & Invite View
const ProfileView: React.FC<{ user: User, logout: () => void }> = ({ user, logout }) => {
  return (
    <div className="pb-24 space-y-6 animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-3xl font-bold text-emerald-950 shadow-lg">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-2xl font-serif text-white">{user.name}</h2>
          <p className="text-emerald-400">{user.email}</p>
          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-gold-500/20 text-gold-400 text-xs border border-gold-500/30">
            {user.status === UserStatus.SUBSCRIBED ? 'Membro Premium' : 'Período de Teste'}
          </span>
        </div>
      </div>

      <div className="bg-emerald-900/30 rounded-xl p-6 border border-white/5">
        <h3 className="font-serif text-lg text-gold-400 mb-4">Convide Amigos</h3>
        <p className="text-sm text-gray-400 mb-4">Ganhe XP extra convidando amigos para o Desafio Bíblico.</p>
        <div className="flex gap-2">
           <input disabled value={`lumen.app/invite/${user.id}`} className="flex-1 bg-black/30 rounded px-3 py-2 text-gray-500 text-sm font-mono" />
           <GoldButton className="py-2 px-4 text-sm" onClick={() => alert("Link copiado!")}>Copiar</GoldButton>
        </div>
        <p className="text-xs text-emerald-500 mt-2 text-center">
           {user.invitedCount} amigos convidados
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-emerald-900/30 p-4 rounded-xl text-center">
           <div className="text-2xl font-bold text-white">{user.xp}</div>
           <div className="text-xs text-gray-400 uppercase">Pontos de Fé</div>
        </div>
        <div className="bg-emerald-900/30 p-4 rounded-xl text-center">
           <div className="text-2xl font-bold text-white">{user.badges.length}</div>
           <div className="text-xs text-gray-400 uppercase">Medalhas</div>
        </div>
      </div>
      
      <button onClick={logout} className="w-full py-4 text-red-400 hover:bg-red-900/10 rounded-lg transition-colors flex items-center justify-center gap-2">
        <LogOut className="w-4 h-4" /> Sair da conta
      </button>
    </div>
  );
}

// --- Main Layout & App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<View>('AUTH');
  const [showPaywall, setShowPaywall] = useState(false);
  const [challenges, setChallenges] = useState<Challenge[]>(INITIAL_CHALLENGES);
  
  // Dynamic Content State
  const [dailyVerse, setDailyVerse] = useState({ text: "O Senhor é o meu pastor, nada me faltará.", ref: "Salmos 23:1" });
  const [verseExplanation, setVerseExplanation] = useState("");
  const [loadingVerseAi, setLoadingVerseAi] = useState(false);

  // Initialization
  useEffect(() => {
    const storedUser = localStorage.getItem('lumen_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      checkSubscriptionStatus(parsedUser);
    }
    
    // Load Verse AI
    const fetchExplanation = async () => {
      setLoadingVerseAi(true);
      const explanation = await generateVerseExplanation(dailyVerse.text);
      setVerseExplanation(explanation);
      setLoadingVerseAi(false);
    };
    fetchExplanation();

  }, []);

  const checkSubscriptionStatus = (u: User) => {
    const now = Date.now();
    const daysSinceCreation = (now - u.createdAt) / (1000 * 60 * 60 * 24);
    
    if (daysSinceCreation > TRIAL_DAYS && u.status !== UserStatus.SUBSCRIBED) {
      // Force paywall status update
      const updatedUser = { ...u, status: UserStatus.EXPIRED };
      setUser(updatedUser);
      localStorage.setItem('lumen_user', JSON.stringify(updatedUser));
      setShowPaywall(true);
      setView('PAYWALL');
    } else {
      setView('HOME');
    }
  };

  const handleSubscribe = () => {
    if (!user) return;
    const updatedUser: User = { ...user, status: UserStatus.SUBSCRIBED };
    setUser(updatedUser);
    localStorage.setItem('lumen_user', JSON.stringify(updatedUser));
    setShowPaywall(false);
    setView('HOME');
    alert("Assinatura confirmada! Bem-vindo ao plano Premium.");
  };

  const handleLogin = (u: User) => {
    setUser(u);
    checkSubscriptionStatus(u);
  };
  
  const handleLogout = () => {
    localStorage.removeItem('lumen_user');
    setUser(null);
    setView('AUTH');
  }

  const updateXP = (amount: number) => {
    if (!user) return;
    const updatedUser = { ...user, xp: user.xp + amount };
    setUser(updatedUser);
    localStorage.setItem('lumen_user', JSON.stringify(updatedUser));
  };

  // Navigation Handler
  const renderView = () => {
    if (!user) return <AuthView onLogin={handleLogin} />;
    if (showPaywall) return <PaywallView onSubscribe={handleSubscribe} />;

    switch (view) {
      case 'HOME':
        return <DashboardView user={user} onNavigate={setView} verse={dailyVerse} aiExplanation={verseExplanation} loadingAi={loadingVerseAi} />;
      case 'BIBLE':
        return <BibleReader />;
      case 'QUIZ':
        return <QuizView user={user} onXPUpdate={updateXP} />;
      case 'CHALLENGES':
        return (
          <div className="pb-24 animate-fade-in">
             <h2 className="font-serif text-2xl text-gold-400 mb-6">Desafios Diários</h2>
             <div className="space-y-4">
                {challenges.map(c => (
                  <div key={c.id} className="bg-emerald-900/40 border border-emerald-800 p-4 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => {
                          const updated = challenges.map(ch => ch.id === c.id ? {...ch, completed: !ch.completed} : ch);
                          setChallenges(updated);
                          if(!c.completed) updateXP(c.reward);
                        }}
                        className={`w-6 h-6 rounded border flex items-center justify-center transition-colors ${c.completed ? 'bg-gold-500 border-gold-500' : 'border-gray-500'}`}
                      >
                        {c.completed && <CheckCircle className="w-4 h-4 text-black" />}
                      </button>
                      <div>
                        <h4 className={`font-medium ${c.completed ? 'text-gray-500 line-through' : 'text-white'}`}>{c.title}</h4>
                        <span className="text-xs text-gold-500">+{c.reward} XP</span>
                      </div>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        );
      case 'PROFILE':
        return <ProfileView user={user} logout={handleLogout} />;
      default:
        return <DashboardView user={user} onNavigate={setView} verse={dailyVerse} aiExplanation={verseExplanation} loadingAi={loadingVerseAi} />;
    }
  };

  return (
    <div className="min-h-screen font-sans bg-[#051812] text-gray-100 max-w-md mx-auto border-x border-emerald-900/30 relative shadow-2xl overflow-hidden">
      
      {/* Sticky Header */}
      {user && !showPaywall && (
        <header className="sticky top-0 z-30 bg-[#051812]/90 backdrop-blur-md border-b border-gold-500/10 px-6 py-4 flex items-center justify-between">
           <span className="font-serif text-gold-500 text-xl tracking-widest font-bold">LUMEN</span>
           <div className="flex items-center gap-3">
             <div className="px-3 py-1 rounded-full bg-emerald-900/50 border border-gold-500/20 text-xs text-gold-400 font-bold">
               {user.status === 'TRIAL' ? `${TRIAL_DAYS} Dias Grátis` : 'PREMIUM'}
             </div>
           </div>
        </header>
      )}

      <main className="p-6 min-h-[90vh]">
        {renderView()}
      </main>

      {/* Navigation Bar */}
      {user && !showPaywall && view !== 'AUTH' && (
        <nav className="fixed bottom-0 max-w-md w-full bg-[#092E23]/95 backdrop-blur-lg border-t border-gold-500/20 px-6 py-4 flex justify-between items-center z-40 pb-8">
          <button onClick={() => setView('HOME')} className={`flex flex-col items-center gap-1 ${view === 'HOME' ? 'text-gold-400' : 'text-emerald-600'}`}>
            <Menu className="w-6 h-6" />
            <span className="text-[10px]">Início</span>
          </button>
          <button onClick={() => setView('BIBLE')} className={`flex flex-col items-center gap-1 ${view === 'BIBLE' ? 'text-gold-400' : 'text-emerald-600'}`}>
            <BookOpen className="w-6 h-6" />
            <span className="text-[10px]">Bíblia</span>
          </button>
          <div className="relative -top-6">
            <button onClick={() => setView('QUIZ')} className="w-14 h-14 rounded-full bg-gradient-to-b from-gold-400 to-gold-600 flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.4)] text-emerald-950 transform hover:scale-110 transition-transform border-4 border-[#051812]">
              <Gamepad2 className="w-6 h-6" />
            </button>
          </div>
          <button onClick={() => setView('CHALLENGES')} className={`flex flex-col items-center gap-1 ${view === 'CHALLENGES' ? 'text-gold-400' : 'text-emerald-600'}`}>
            <Trophy className="w-6 h-6" />
            <span className="text-[10px]">Desafios</span>
          </button>
          <button onClick={() => setView('PROFILE')} className={`flex flex-col items-center gap-1 ${view === 'PROFILE' ? 'text-gold-400' : 'text-emerald-600'}`}>
            <UserIcon className="w-6 h-6" />
            <span className="text-[10px]">Perfil</span>
          </button>
        </nav>
      )}
    </div>
  );
}