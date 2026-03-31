import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../i18n/useTranslation';
import { Navbar } from '../components/layout/Navbar';

interface CardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  onClick: () => void;
}

function LandingCard({ title, description, icon, onClick }: CardProps) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center p-5 sm:p-8 bg-dark-800 border border-dark-600 text-dark-100 rounded-2xl hover:border-accent-500/50 hover:bg-dark-700 hover:shadow-[0_0_30px_rgba(248,110,37,0.1)] transition-all duration-300 h-full min-h-0 sm:min-h-[250px] group"
    >
      <div className="w-14 h-14 sm:w-20 sm:h-20 bg-dark-700 border border-dark-500 rounded-2xl flex items-center justify-center mb-3 sm:mb-6 group-hover:bg-accent-500/10 group-hover:border-accent-500/30 transition-all duration-300">
        {icon}
      </div>
      <h3 className="text-lg sm:text-2xl font-bold mb-2 text-white group-hover:text-accent-500 transition-colors">{title}</h3>
      <p className="text-dark-300 text-center max-w-xs">{description}</p>
    </button>
  );
}

const BookIcon = (
  <svg className="w-10 h-10 text-accent-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const QuizIcon = (
  <svg className="w-10 h-10 text-accent-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const WritingIcon = (
  <svg className="w-10 h-10 text-accent-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
  </svg>
);

const WordIcon = (
  <svg className="w-10 h-10 text-accent-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

const UserIcon = (
  <svg className="w-10 h-10 text-accent-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

export function LandingPage() {
  const { role } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const isTeacherOrAdmin = role === 'teacher' || role === 'admin';

  const exerciseCards = [
    {
      key: 'learn',
      title: t('learningMode'),
      description: t('learningModeDesc'),
      icon: BookIcon,
      path: '/lernmodus',
    },
    {
      key: 'quiz',
      title: t('quizMode'),
      description: t('quizModeDesc'),
      icon: QuizIcon,
      path: '/quiz',
    },
    {
      key: 'writing',
      title: t('writingTest'),
      description: t('writingTestDesc'),
      icon: WritingIcon,
      path: '/schreibkontrolle',
    },
  ];

  const managementCards: typeof exerciseCards = [];

  if (role && role !== 'guest') {
    managementCards.push({
      key: 'words',
      title: t('wordManagement'),
      description: t('wordManagementDesc'),
      icon: WordIcon,
      path: '/words',
    });
  }

  if (isTeacherOrAdmin) {
    managementCards.push({
      key: 'users',
      title: t('userManagement'),
      description: t('userManagementDesc'),
      icon: UserIcon,
      path: '/users',
    });
  }

  if (role === 'admin') {
    managementCards.push({
      key: 'fachbereiche',
      title: t('fachbereichManagement'),
      description: t('fachbereichManagementDesc'),
      icon: WordIcon,
      path: '/fachbereiche',
    });
  }

  return (
    <div className="min-h-screen bg-dark-950">
      <Navbar />
      <div className="p-3 sm:p-4 md:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Exercise cards — always 3 columns */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 ${managementCards.length > 0 ? 'lg:h-[calc(60vh-80px)]' : 'lg:h-[calc(100vh-120px)]'}`}>
          {exerciseCards.map((card) => (
            <LandingCard
              key={card.key}
              title={card.title}
              description={card.description}
              icon={card.icon}
              gradient=""
              onClick={() => navigate(card.path)}
            />
          ))}
        </div>

        {/* Management cards — below */}
        {managementCards.length > 0 && (
          <div className={`grid gap-4 sm:gap-6 grid-cols-1 ${managementCards.length >= 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : managementCards.length === 2 ? 'sm:grid-cols-2 lg:grid-cols-2' : 'max-w-md mx-auto'} lg:h-[calc(40vh-80px)]`}>
            {managementCards.map((card) => (
              <LandingCard
                key={card.key}
                title={card.title}
                description={card.description}
                icon={card.icon}
                gradient=""
                onClick={() => navigate(card.path)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
