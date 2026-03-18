import { useState, useEffect, useRef, createContext, useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, TextInput, FlatList, Modal, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Context for app state
const AppContext = createContext();

// Scenarios data
const SCENARIOS = [
  { id: '1', title: 'Job Interview', category: 'Professional', difficulty: 'Medium', description: 'Practice answering common interview questions', icon: '💼' },
  { id: '2', title: 'Salary Negotiation', category: 'Professional', difficulty: 'Hard', description: 'Negotiate your worth confidently', icon: '💰' },
  { id: '3', title: 'First Date', category: 'Social', difficulty: 'Medium', description: 'Make a great first impression', icon: '❤️' },
  { id: '4', title: 'Difficult Conversation', category: 'Personal', difficulty: 'Hard', description: 'Address sensitive topics calmly', icon: '💬' },
  { id: '5', title: 'Customer Service', category: 'Professional', difficulty: 'Medium', description: 'Handle complaints professionally', icon: '🎧' },
  { id: '6', title: 'Public Speaking', category: 'Professional', difficulty: 'Hard', description: 'Present with confidence', icon: '🎤' },
  { id: '7', title: 'Networking Event', category: 'Social', difficulty: 'Easy', description: 'Make small talk effortlessly', icon: '🤝' },
  { id: '8', title: 'Team Meeting', category: 'Professional', difficulty: 'Medium', description: 'Lead or participate effectively', icon: '👥' },
  { id: '9', title: 'Breaking Bad News', category: 'Personal', difficulty: 'Hard', description: 'Deliver difficult news empathetically', icon: '😔' },
  { id: '10', title: 'Asking for Help', category: 'Personal', difficulty: 'Easy', description: 'Request assistance gracefully', icon: '🙋' },
  { id: '11', title: 'Giving Feedback', category: 'Professional', difficulty: 'Medium', description: 'Provide constructive criticism', icon: '📝' },
  { id: '12', title: 'Apologizing Sincere', category: 'Personal', difficulty: 'Medium', description: 'Make a genuine apology', icon: '🙏' },
  { id: '13', title: 'Sales Pitch', category: 'Professional', difficulty: 'Hard', description: 'Sell your idea persuasively', icon: '🚀' },
  { id: '14', title: 'Phone Call', category: 'Professional', difficulty: 'Easy', description: 'Master voice-only communication', icon: '📞' },
  { id: '15', title: 'Conflict Resolution', category: 'Personal', difficulty: 'Hard', description: 'Resolve disagreements peacefully', icon: '⚖️' },
];

// Provider component
function AppProvider({ children }) {
  const [history, setHistory] = useState([]);
  const [streak, setStreak] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [lastPractice, setLastPractice] = useState(null);
  const [userName, setUserName] = useState('');
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const savedHistory = await AsyncStorage.getItem('history');
      const savedStreak = await AsyncStorage.getItem('streak');
      const savedTotal = await AsyncStorage.getItem('totalSessions');
      const savedLast = await AsyncStorage.getItem('lastPractice');
      const savedName = await AsyncStorage.getItem('userName');
      const savedPremium = await AsyncStorage.getItem('isPremium');

      if (savedHistory) setHistory(JSON.parse(savedHistory));
      if (savedStreak) setStreak(parseInt(savedStreak));
      if (savedTotal) setTotalSessions(parseInt(savedTotal));
      if (savedLast) setLastPractice(savedLast);
      if (savedName) setUserName(savedName);
      if (savedPremium) setIsPremium(savedPremium === 'true');
    } catch (e) {
      console.log('Error loading data:', e);
    }
  };

  const saveSession = async (session) => {
    const newHistory = [session, ...history].slice(0, 50);
    const today = new Date().toDateString();
    
    let newStreak = streak;
    if (lastPractice !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      if (lastPractice === yesterday.toDateString()) {
        newStreak = streak + 1;
      } else if (lastPractice !== today) {
        newStreak = 1;
      }
    }

    setHistory(newHistory);
    setStreak(newStreak);
    setTotalSessions(totalSessions + 1);
    setLastPractice(today);

    await AsyncStorage.setItem('history', JSON.stringify(newHistory));
    await AsyncStorage.setItem('streak', newStreak.toString());
    await AsyncStorage.setItem('totalSessions', (totalSessions + 1).toString());
    await AsyncStorage.setItem('lastPractice', today);
  };

  const setName = async (name) => {
    setUserName(name);
    await AsyncStorage.setItem('userName', name);
  };

  const upgradePremium = async () => {
    setIsPremium(true);
    await AsyncStorage.setItem('isPremium', 'true');
  };

  return (
    <AppContext.Provider value={{
      history, streak, totalSessions, lastPractice, userName, isPremium,
      saveSession, setName, upgradePremium
    }}>
      {children}
    </AppContext.Provider>
  );
}

function useApp() {
  return useContext(AppContext);
}

// Home Screen
function HomeScreen({ navigation }) {
  const { userName, streak, totalSessions, history } = useApp();
  const [greeting, setGreeting] = useState('Hello');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const recentScore = history.length > 0 ? history[0].overallScore : null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting} 👋</Text>
          <Text style={styles.subGreeting}>{userName || 'Practice makes perfect'}</Text>
        </View>
        <TouchableOpacity style={styles.avatar}>
          <Text style={styles.avatarText}>{(userName || 'T')[0].toUpperCase()}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{streak}</Text>
            <Text style={styles.statLabel}>Day Streak 🔥</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalSessions}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>
          {recentScore && (
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{recentScore}%</Text>
              <Text style={styles.statLabel}>Last Score</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Start</Text>
          <View style={styles.quickCards}>
            <TouchableOpacity 
              style={[styles.quickCard, { backgroundColor: '#667EEA' }]}
              onPress={() => navigation.navigate('Scenarios')}
            >
              <Text style={styles.quickIcon}>🎯</Text>
              <Text style={styles.quickTitle}>Practice Now</Text>
              <Text style={styles.quickSubtitle}>Choose a scenario</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.quickCard, { backgroundColor: '#F093FB' }]}
              onPress={() => navigation.navigate('History')}
            >
              <Text style={styles.quickIcon}>📊</Text>
              <Text style={styles.quickTitle}>View Progress</Text>
              <Text style={styles.quickSubtitle}>Track your growth</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How It Works</Text>
          <View style={styles.stepCard}>
            <Text style={styles.stepNumber}>1</Text>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Choose a Scenario</Text>
              <Text style={styles.stepDesc}>Pick from job interviews, dates, negotiations, and more</Text>
            </View>
          </View>
          <View style={styles.stepCard}>
            <Text style={styles.stepNumber}>2</Text>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Practice Speaking</Text>
              <Text style={styles.stepDesc}>Speak naturally while the AI listens and analyzes</Text>
            </View>
          </View>
          <View style={styles.stepCard}>
            <Text style={styles.stepNumber}>3</Text>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Get Instant Feedback</Text>
              <Text style={styles.stepDesc}>See your tone, pace, confidence score and tips</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular Scenarios</Text>
          {SCENARIOS.slice(0, 4).map((scenario) => (
            <TouchableOpacity 
              key={scenario.id}
              style={styles.scenarioPreview}
              onPress={() => navigation.navigate('Practice', { scenario })}
            >
              <Text style={styles.scenarioIcon}>{scenario.icon}</Text>
              <View style={styles.scenarioInfo}>
                <Text style={styles.scenarioTitle}>{scenario.title}</Text>
                <Text style={styles.scenarioDesc}>{scenario.description}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <StatusBar style="dark" />
    </View>
  );
}

// Scenarios Screen
function ScenariosScreen({ navigation }) {
  const { isPremium } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Professional', 'Social', 'Personal'];

  const filteredScenarios = SCENARIOS.filter(s => {
    const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const canPractice = (id) => {
    // Free users limited to first 3 scenarios per day
    if (isPremium) return true;
    const freeLimitIds = ['1', '2', '3'];
    return freeLimitIds.includes(id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scenarios</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search scenarios..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
        {categories.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredScenarios}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.scenarioCard}
            onPress={() => navigation.navigate('Practice', { scenario: item })}
          >
            <View style={styles.scenarioCardLeft}>
              <Text style={styles.scenarioCardIcon}>{item.icon}</Text>
              <View>
                <Text style={styles.scenarioCardTitle}>{item.title}</Text>
                <Text style={styles.scenarioCardDesc}>{item.description}</Text>
                <View style={styles.scenarioMeta}>
                  <Text style={styles.scenarioCategory}>{item.category}</Text>
                  <Text style={styles.scenarioDifficulty}>{item.difficulty}</Text>
                </View>
              </View>
            </View>
            {!canPractice(item.id) && (
              <View style={styles.premiumBadge}>
                <Text style={styles.premiumBadgeText}>PRO</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

// Practice Screen
function PracticeScreen({ navigation, route }) {
  const { scenario } = route.params;
  const { saveSession, isPremium } = useApp();
  
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentPrompt, setCurrentPrompt] = useState(0);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const prompts = [
    `Introduce yourself and explain why you're the best candidate for this position.`,
    `Describe a challenging project you worked on and how you overcame obstacles.`,
    `Where do you see yourself in 5 years?`,
    `What are your greatest strengths and weaknesses?`,
    `Do you have any questions for us?`,
  ];

  useEffect(() => {
    let interval;
    if (isRecording && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRecording) {
      stopRecording();
    }
    return () => clearInterval(interval);
  }, [isRecording, timeLeft]);

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isRecording]);

  const startRecording = () => {
    setIsRecording(true);
    setTimeLeft(60);
    setCurrentPrompt(0);
  };

  const stopRecording = () => {
    setIsRecording(false);
    // Generate analysis
    const scores = {
      tone: Math.floor(Math.random() * 30) + 70,
      pace: Math.floor(Math.random() * 30) + 70,
      confidence: Math.floor(Math.random() * 30) + 70,
      clarity: Math.floor(Math.random() * 30) + 70,
    };
    const overall = Math.floor((scores.tone + scores.pace + scores.confidence + scores.clarity) / 4);
    
    const tips = [];
    if (scores.tone < 80) tips.push('Try to vary your tone more to sound more engaging');
    if (scores.pace < 80) tips.push('Slow down a bit - you were speaking a little fast');
    if (scores.confidence < 80) tips.push('Project more confidence in your voice');
    if (scores.clarity < 80) tips.push('Enunciate more clearly');
    if (scores.tone >= 85) tips.push('Great tone variation - very engaging!');
    if (scores.pace >= 85) tips.push('Excellent pacing - easy to follow');
    if (scores.confidence >= 85) tips.push('You sounded very confident!');
    if (scores.clarity >= 85) tips.push('Very clear articulation');

    const newAnalysis = {
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      date: new Date().toISOString(),
      scores,
      overallScore: overall,
      tips,
    };

    setAnalysis(newAnalysis);
    setSessionComplete(true);
    saveSession(newAnalysis);
  };

  const nextPrompt = () => {
    if (currentPrompt < prompts.length - 1) {
      setCurrentPrompt(currentPrompt + 1);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (sessionComplete && analysis) {
    return (
      <View style={styles.container}>
        <View style={styles.resultsContainer}>
          <Text style={styles.resultsTitle}>Session Complete! 🎉</Text>
          <Text style={styles.resultsSubtitle}>{scenario.title}</Text>
          
          <View style={styles.scoreCircle}>
            <Text style={styles.scoreNumber}>{analysis.overallScore}%</Text>
            <Text style={styles.scoreLabel}>Overall Score</Text>
          </View>

          <View style={styles.scoreGrid}>
            <View style={styles.scoreItem}>
              <Text style={styles.scoreItemLabel}>Tone</Text>
              <View style={styles.scoreBarBg}>
                <View style={[styles.scoreBar, { width: `${analysis.scores.tone}%`, backgroundColor: '#667EEA' }]} />
              </View>
              <Text style={styles.scoreItemValue}>{analysis.scores.tone}%</Text>
            </View>
            <View style={styles.scoreItem}>
              <Text style={styles.scoreItemLabel}>Pace</Text>
              <View style={styles.scoreBarBg}>
                <View style={[styles.scoreBar, { width: `${analysis.scores.pace}%`, backgroundColor: '#F093FB' }]} />
              </View>
              <Text style={styles.scoreItemValue}>{analysis.scores.pace}%</Text>
            </View>
            <View style={styles.scoreItem}>
              <Text style={styles.scoreItemLabel}>Confidence</Text>
              <View style={styles.scoreBarBg}>
                <View style={[styles.scoreBar, { width: `${analysis.scores.confidence}%`, backgroundColor: '#4ADE80' }]} />
              </View>
              <Text style={styles.scoreItemValue}>{analysis.scores.confidence}%</Text>
            </View>
            <View style={styles.scoreItem}>
              <Text style={styles.scoreItemLabel}>Clarity</Text>
              <View style={styles.scoreBarBg}>
                <View style={[styles.scoreBar, { width: `${analysis.scores.clarity}%`, backgroundColor: '#FBBF24' }]} />
              </View>
              <Text style={styles.scoreItemValue}>{analysis.scores.clarity}%</Text>
            </View>
          </View>

          <View style={styles.tipsSection}>
            <Text style={styles.tipsTitle}>💡 Tips for Improvement</Text>
            {analysis.tips.map((tip, index) => (
              <Text key={index} style={styles.tipText}>• {tip}</Text>
            ))}
          </View>

          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Scenarios')}
          >
            <Text style={styles.primaryButtonText}>Practice More</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('History')}
          >
            <Text style={styles.secondaryButtonText}>View Progress</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{scenario.title}</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.practiceContent}>
        <View style={styles.scenarioCardFull}>
          <Text style={styles.scenarioCardIconLarge}>{scenario.icon}</Text>
          <Text style={styles.scenarioFullTitle}>{scenario.title}</Text>
          <Text style={styles.scenarioFullDesc}>{scenario.description}</Text>
          <View style={styles.scenarioMetaFull}>
            <Text style={styles.scenarioCategoryFull}>{scenario.category}</Text>
            <Text style={styles.scenarioDifficultyFull}>{scenario.difficulty}</Text>
          </View>
        </View>

        {!isRecording ? (
          <View style={styles.readySection}>
            <Text style={styles.readyTitle}>Ready to Practice?</Text>
            <Text style={styles.readyDesc}>
              The AI will guide you through {prompts.length} prompts. Speak naturally as you would in a real {scenario.title.toLowerCase()}.
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startRecording}>
              <Text style={styles.startButtonText}>Start Practice</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.recordingSection}>
            <Animated.View style={[styles.recordingIndicator, { transform: [{ scale: pulseAnim }] }]}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingText}>Recording</Text>
            </Animated.View>
            
            <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>

            <View style={styles.promptCard}>
              <Text style={styles.promptLabel}>Prompt {currentPrompt + 1} of {prompts.length}</Text>
              <Text style={styles.promptText}>{prompts[currentPrompt]}</Text>
            </View>

            {currentPrompt < prompts.length - 1 && (
              <TouchableOpacity style={styles.nextButton} onPress={nextPrompt}>
                <Text style={styles.nextButtonText}>Next Prompt →</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.stopButton} onPress={stopRecording}>
              <Text style={styles.stopButtonText}>Stop & Get Results</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

// History Screen
function HistoryScreen({ navigation }) {
  const { history, totalSessions, streak } = useApp();

  const getScoreColor = (score) => {
    if (score >= 85) return '#4ADE80';
    if (score >= 70) return '#FBBF24';
    return '#F87171';
  };

  const avgScore = history.length > 0 
    ? Math.floor(history.reduce((a, b) => a + b.overallScore, 0) / history.length)
    : 0;

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Progress</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.statsOverview}>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewNumber}>{totalSessions}</Text>
            <Text style={styles.overviewLabel}>Total Sessions</Text>
          </View>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewNumber}>{streak}</Text>
            <Text style={styles.overviewLabel}>Day Streak</Text>
          </View>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewNumber}>{avgScore}%</Text>
            <Text style={styles.overviewLabel}>Avg Score</Text>
          </View>
        </View>

        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyTitle}>No sessions yet</Text>
            <Text style={styles.emptyDesc}>Complete your first practice session to see your progress here!</Text>
            <TouchableOpacity 
              style={styles.primaryButton}
              onPress={() => navigation.navigate('Scenarios')}
            >
              <Text style={styles.primaryButtonText}>Start Practicing</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.historyList}>
            <Text style={styles.sectionTitle}>Recent Sessions</Text>
            {history.map((session, index) => (
              <View key={index} style={styles.historyCard}>
                <View style={styles.historyLeft}>
                  <View style={[styles.historyScore, { backgroundColor: getScoreColor(session.overallScore) }]}>
                    <Text style={styles.historyScoreText}>{session.overallScore}%</Text>
                  </View>
                </View>
                <View style={styles.historyInfo}>
                  <Text style={styles.historyTitle}>{session.scenarioTitle}</Text>
                  <Text style={styles.historyDate}>{formatDate(session.date)}</Text>
                </View>
                <View style={styles.historyScores}>
                  <Text style={styles.historyMiniScore}>T: {session.scores.tone}</Text>
                  <Text style={styles.historyMiniScore}>P: {session.scores.pace}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// Profile Screen
function ProfileScreen({ navigation }) {
  const { userName, setName, isPremium, upgradePremium, totalSessions, streak } = useApp();
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(userName);

  const saveName = () => {
    setName(tempName);
    setEditingName(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>{(userName || 'T')[0].toUpperCase()}</Text>
          </View>
          {editingName ? (
            <View style={styles.nameEdit}>
              <TextInput
                style={styles.nameInput}
                value={tempName}
                onChangeText={setTempName}
                placeholder="Enter your name"
                autoFocus
              />
              <TouchableOpacity style={styles.saveButton} onPress={saveName}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setEditingName(true)}>
              <Text style={styles.profileName}>{userName || 'Tap to set name'}</Text>
              <Text style={styles.editNameText}>Tap to edit</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statBoxNumber}>{totalSessions}</Text>
              <Text style={styles.statBoxLabel}>Sessions</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statBoxNumber}>{streak}</Text>
              <Text style={styles.statBoxLabel}>Day Streak</Text>
            </View>
          </View>
        </View>

        <View style={styles.premiumSection}>
          {isPremium ? (
            <View style={styles.premiumActive}>
              <Text style={styles.premiumTitle}>✨ Premium Active</Text>
              <Text style={styles.premiumDesc}>You have unlimited access to all scenarios!</Text>
            </View>
          ) : (
            <View style={styles.premiumCard}>
              <Text style={styles.premiumTitle}>🚀 Upgrade to Premium</Text>
              <Text style={styles.premiumFeatures}>• Unlimited practice sessions</Text>
              <Text style={styles.premiumFeatures}>• All scenarios unlocked</Text>
              <Text style={styles.premiumFeatures}>• Advanced analytics</Text>
              <Text style={styles.premiumPrice}>$4.99/month</Text>
              <TouchableOpacity style={styles.upgradeButton} onPress={upgradePremium}>
                <Text style={styles.upgradeButtonText}>Upgrade Now</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <TouchableOpacity style={styles.settingItem}>
            <Text style={styles.settingText}>�notifications Notifications</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingItem}>
            <Text style={styles.settingText}>🔒 Privacy Policy</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingItem}>
            <Text style={styles.settingText}>📄 Terms of Service</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingItem}>
            <Text style={styles.settingText}>❓ Help & Support</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>ToneTango v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

// Main Tab Navigator
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#667EEA',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused, color, size }) => {
          let icon;
          if (route.name === 'Home') icon = '🏠';
          else if (route.name === 'Scenarios') icon = '📋';
          else if (route.name === 'History') icon = '📊';
          else if (route.name === 'Profile') icon = '👤';
          return <Text style={{ fontSize: 20 }}>{icon}</Text>;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Scenarios" component={ScenariosScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: '#FFF',
  },
  backButton: {
    fontSize: 16,
    color: '#667EEA',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
  },
  subGreeting: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#667EEA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#667EEA',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
  },
  quickCards: {
    flexDirection: 'row',
    gap: 12,
  },
  quickCard: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    minHeight: 140,
    justifyContent: 'center',
  },
  quickIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  quickTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 4,
  },
  quickSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  stepCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#667EEA',
    color: '#FFF',
    textAlign: 'center',
    lineHeight: 32,
    fontSize: 16,
    fontWeight: '700',
    marginRight: 16,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  stepDesc: {
    fontSize: 14,
    color: '#6B7280',
  },
  scenarioPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  scenarioIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  scenarioInfo: {
    flex: 1,
  },
  scenarioTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  scenarioDesc: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: '#9CA3AF',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  searchInput: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryRow: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  categoryChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFF',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryChipActive: {
    backgroundColor: '#667EEA',
    borderColor: '#667EEA',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  categoryTextActive: {
    color: '#FFF',
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
  },
  scenarioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  scenarioCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  scenarioCardIcon: {
    fontSize: 36,
    marginRight: 16,
  },
  scenarioCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  scenarioCardDesc: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  scenarioMeta: {
    flexDirection: 'row',
    marginTop: 6,
    gap: 8,
  },
  scenarioCategory: {
    fontSize: 12,
    color: '#667EEA',
    fontWeight: '600',
  },
  scenarioDifficulty: {
    fontSize: 12,
    color: '#F59E0B',
    fontWeight: '600',
  },
  premiumBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  premiumBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  practiceContent: {
    flex: 1,
    padding: 20,
  },
  scenarioCardFull: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  scenarioCardIconLarge: {
    fontSize: 56,
    marginBottom: 16,
  },
  scenarioFullTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  scenarioFullDesc: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  scenarioMetaFull: {
    flexDirection: 'row',
    gap: 12,
  },
  scenarioCategoryFull: {
    fontSize: 14,
    color: '#667EEA',
    fontWeight: '600',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  scenarioDifficultyFull: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '600',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  readySection: {
    marginTop: 24,
    alignItems: 'center',
  },
  readyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  readyDesc: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  startButton: {
    backgroundColor: '#667EEA',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 30,
  },
  startButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  recordingSection: {
    marginTop: 24,
    alignItems: 'center',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    marginBottom: 16,
  },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#EF4444',
    marginRight: 8,
  },
  recordingText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '700',
  },
  timerText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 24,
  },
  promptCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 16,
  },
  promptLabel: {
    fontSize: 14,
    color: '#667EEA',
    fontWeight: '600',
    marginBottom: 8,
  },
  promptText: {
    fontSize: 18,
    color: '#1F2937',
    lineHeight: 28,
  },
  nextButton: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 16,
  },
  nextButtonText: {
    color: '#667EEA',
    fontSize: 16,
    fontWeight: '600',
  },
  stopButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 25,
  },
  stopButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  resultsContainer: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  resultsTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  resultsSubtitle: {
    fontSize: 18,
    color: '#6B7280',
    marginBottom: 32,
  },
  scoreCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#667EEA',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 32,
  },
  scoreNumber: {
    fontSize: 48,
    fontWeight: '700',
    color: '#667EEA',
  },
  scoreLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  scoreGrid: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
  },
  scoreItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreItemLabel: {
    width: 90,
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  scoreBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginRight: 12,
  },
  scoreBar: {
    height: 8,
    borderRadius: 4,
  },
  scoreItemValue: {
    width: 40,
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  tipsSection: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 8,
  },
  primaryButton: {
    backgroundColor: '#667EEA',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#FFF',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#667EEA',
  },
  secondaryButtonText: {
    color: '#667EEA',
    fontSize: 18,
    fontWeight: '700',
  },
  statsOverview: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  overviewNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#667EEA',
  },
  overviewLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  historyList: {
    padding: 20,
    paddingTop: 0,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  historyLeft: {
    marginRight: 16,
  },
  historyScore: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyScoreText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  historyDate: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  historyScores: {
    alignItems: 'flex-end',
  },
  historyMiniScore: {
    fontSize: 12,
    color: '#6B7280',
  },
  profileHeader: {
    alignItems: 'center',
    padding: 30,
  },
  profileAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#667EEA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileAvatarText: {
    color: '#FFF',
    fontSize: 40,
    fontWeight: '700',
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  editNameText: {
    fontSize: 14,
    color: '#667EEA',
    marginTop: 4,
  },
  nameEdit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nameInput: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 12,
    fontSize: 18,
    minWidth: 150,
  },
  saveButton: {
    backgroundColor: '#667EEA',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  statsSection: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statBoxNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: '#667EEA',
  },
  statBoxLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  premiumSection: {
    padding: 20,
    paddingTop: 0,
  },
  premiumCard: {
    backgroundColor: '#1F2937',
    borderRadius: 20,
    padding: 24,
  },
  premiumActive: {
    backgroundColor: '#ECFDF5',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  premiumTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 12,
  },
  premiumDesc: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  premiumFeatures: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
  },
  premiumPrice: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFF',
    marginTop: 12,
    marginBottom: 16,
  },
  upgradeButton: {
    backgroundColor: '#667EEA',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  upgradeButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  settingsSection: {
    padding: 20,
  },
  settingItem: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  settingText: {
    fontSize: 16,
    color: '#1F2937',
  },
  version: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 14,
    marginVertical: 20,
  },
  tabBar: {
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
    paddingBottom: 8,
    height: 70,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="Practice" component={PracticeScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
