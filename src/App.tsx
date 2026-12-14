/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ConfettiOverlay } from './components/ConfettiOverlay';
import { StatusToolbar } from './components/StatusToolbar';
import { TopNav } from './components/TopNav';
import { ArenaScreen } from './components/screens/ArenaScreen';
import { CertificateScreen } from './components/screens/CertificateScreen';
import { HeatLabScreen } from './components/screens/HeatLabScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { LightKingdomScreen } from './components/screens/LightKingdomScreen';
import { MindMapScreen } from './components/screens/MindMapScreen';
import { SoundCityScreen } from './components/screens/SoundCityScreen';
import { TeacherModeModal } from './components/screens/TeacherModeModal';
import {
  DEFAULT_PROGRESS,
  getRankInfo,
  getTotalScore,
  loadProgress,
  saveProgress,
} from './data/curriculum';
import { AppProgress, ScreenId, StudentRecord, TeacherSettings } from './types';
import { soundEngine, stopSpeaking } from './utils/soundEngine';

export default function App() {
  const [progress, setProgress] = useState<AppProgress>(() => loadProgress());
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('home');
  const [showConfetti, setShowConfetti] = useState(false);
  const [teacherOpen, setTeacherOpen] = useState(false);

  useEffect(() => {
    saveProgress(progress);
    soundEngine.setSfxEnabled(progress.soundEnabled);
    soundEngine.setMusicEnabled(progress.musicEnabled);
  }, [progress]);

  const triggerCelebration = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3800);
  };

  const handleNavigate = (screen: ScreenId) => {
    stopSpeaking();
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetProgress = () => {
    stopSpeaking();
    const preservedHistory = progress.history;
    const preservedTeacher = progress.teacherSettings;
    setProgress({
      ...DEFAULT_PROGRESS,
      soundEnabled: progress.soundEnabled,
      musicEnabled: progress.musicEnabled,
      teacherSettings: preservedTeacher,
      history: preservedHistory,
    });
    setCurrentScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveRecord = () => {
    const stats = getTotalScore(progress);
    const percent = Math.round((stats.total / stats.max) * 100);
    const rank = getRankInfo(percent);
    const record: StudentRecord = {
      id: `${Date.now()}`,
      studentName: progress.studentName || 'Nhà khoa học nhí',
      studentClass: progress.studentClass || 'Lớp 4',
      totalScore: stats.total,
      arenaCorrectFirstTry: progress.arena.firstTryCorrectIds.length,
      arenaTotal: 12,
      crystalsCount: stats.crystalsCount,
      rankTitle: rank.title,
      completedAt: new Date().toLocaleString('vi-VN'),
    };
    setProgress((prev) => ({
      ...prev,
      history: [record, ...prev.history].slice(0, 50),
    }));
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F4F7FB] text-slate-900 ${
        progress.teacherSettings.presentationMode ? 'presentation-mode' : ''
      }`}
    >
      <ConfettiOverlay active={showConfetti} />

      <TopNav
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        onOpenTeacher={() => {
          soundEngine.playClick();
          setTeacherOpen(true);
        }}
        enabledMissions={progress.teacherSettings.enabledMissions}
      />

      <StatusToolbar
        progress={progress}
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        onToggleSfx={() =>
          setProgress((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
        }
        onToggleMusic={() =>
          setProgress((p) => ({ ...p, musicEnabled: !p.musicEnabled }))
        }
        onResetProgress={handleResetProgress}
      />

      <main className="flex-1">
        {currentScreen === 'home' && (
          <HomeScreen
            progress={progress}
            onUpdateStudent={(studentName, studentClass, warmupReflection) =>
              setProgress((p) => ({
                ...p,
                studentName,
                studentClass,
                warmupReflection,
              }))
            }
            onNavigate={handleNavigate}
          />
        )}

        {currentScreen === 'mindmap' && (
          <MindMapScreen
            progress={progress}
            onViewNode={(nodeId) =>
              setProgress((p) => ({
                ...p,
                mindmap: {
                  ...p.mindmap,
                  viewedNodeIds: p.mindmap.viewedNodeIds.includes(nodeId)
                    ? p.mindmap.viewedNodeIds
                    : [...p.mindmap.viewedNodeIds, nodeId],
                },
              }))
            }
            onCompleteDragQuiz={(score) => {
              triggerCelebration();
              setProgress((p) => ({
                ...p,
                mindmap: {
                  ...p.mindmap,
                  dragQuizDone: true,
                  score: p.mindmap.dragQuizDone ? p.mindmap.score : score,
                },
              }));
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentScreen === 'light' && (
          <LightKingdomScreen
            progress={progress}
            onCompleteSorting={(score) =>
              setProgress((p) => ({
                ...p,
                light: {
                  ...p.light,
                  sortingDone: true,
                  sortingScore: p.light.sortingDone ? p.light.sortingScore : score,
                },
              }))
            }
            onCompleteShadowStage={(score) =>
              setProgress((p) => ({
                ...p,
                light: {
                  ...p.light,
                  shadowStageDone: true,
                  shadowStageScore: p.light.shadowStageDone
                    ? p.light.shadowStageScore
                    : score,
                },
              }))
            }
            onCompleteHouseCompass={(score) =>
              setProgress((p) => ({
                ...p,
                light: {
                  ...p.light,
                  houseCompassDone: true,
                  houseCompassScore: p.light.houseCompassDone
                    ? p.light.houseCompassScore
                    : score,
                },
              }))
            }
            onUnlockCrystal={() => {
              triggerCelebration();
              setProgress((p) => ({
                ...p,
                light: { ...p.light, unlocked: true },
              }));
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentScreen === 'sound' && (
          <SoundCityScreen
            progress={progress}
            onCompleteNoiseCity={(score) =>
              setProgress((p) => ({
                ...p,
                sound: {
                  ...p.sound,
                  noiseCityDone: true,
                  noiseCityScore: p.sound.noiseCityDone
                    ? p.sound.noiseCityScore
                    : score,
                },
              }))
            }
            onCompleteBand={(score) =>
              setProgress((p) => ({
                ...p,
                sound: {
                  ...p.sound,
                  bandQuestionsDone: true,
                  bandScore: p.sound.bandQuestionsDone ? p.sound.bandScore : score,
                },
              }))
            }
            onUnlockCrystal={() => {
              triggerCelebration();
              setProgress((p) => ({
                ...p,
                sound: { ...p.sound, unlocked: true },
              }));
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentScreen === 'heat' && (
          <HeatLabScreen
            progress={progress}
            onCompleteSorting={(score) =>
              setProgress((p) => ({
                ...p,
                heat: {
                  ...p.heat,
                  sortingDone: true,
                  sortingScore: p.heat.sortingDone ? p.heat.sortingScore : score,
                },
              }))
            }
            onCompleteIceRace={(score) =>
              setProgress((p) => ({
                ...p,
                heat: {
                  ...p.heat,
                  iceRaceDone: true,
                  iceRaceScore: p.heat.iceRaceDone ? p.heat.iceRaceScore : score,
                },
              }))
            }
            onUnlockCrystal={() => {
              triggerCelebration();
              setProgress((p) => ({
                ...p,
                heat: { ...p.heat, unlocked: true },
              }));
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentScreen === 'arena' && (
          <ArenaScreen
            progress={progress}
            onUpdateArena={(arenaData) => {
              if (arenaData.completed && !progress.arena.completed) {
                triggerCelebration();
              }
              setProgress((p) => ({ ...p, arena: arenaData }));
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentScreen === 'certificate' && (
          <CertificateScreen
            progress={progress}
            onSaveResultRecord={handleSaveRecord}
            onResetAndReplay={handleResetProgress}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 px-4 text-center text-xs text-slate-500 no-print flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span>Biệt đội nhí khám phá năng lượng · Khoa học lớp 4 – Bài 14: Ôn tập chủ đề Năng lượng</span>
        {typeof window !== 'undefined' && window.location.protocol !== 'file:' && (
          <>
            <span aria-hidden="true">·</span>
            <a
              href="/biet-doi-nang-luong.html"
              download="index.html"
              className="font-semibold text-sky-700 hover:text-sky-900 underline underline-offset-2"
            >
              Tải về file index.html độc lập
            </a>
          </>
        )}
      </footer>

      <TeacherModeModal
        open={teacherOpen}
        progress={progress}
        onClose={() => setTeacherOpen(false)}
        onUpdateSettings={(teacherSettings: TeacherSettings) =>
          setProgress((p) => ({ ...p, teacherSettings }))
        }
        onResetAll={() => {
          handleResetProgress();
          setTeacherOpen(false);
        }}
      />
    </div>
  );
}
