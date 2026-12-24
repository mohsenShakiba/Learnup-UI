import { Box, Stack } from "@mui/material";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import setupOpenApi from "./api/setup";
import "./App.css";
import LoginPage from "./features/auth/LoginPage";
import { RequireAuth } from "./features/auth/RequireAuth";
import SignupPage from "./features/auth/SignupPage";
import ChatPage from "./features/chat/ChatPage";
import CourseDetailPage from "./features/courses/CourseDetailPage";
import ListCoursesPage from "./features/courses/ListCoursesPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import GrammarDetailPage from "./features/grammar/pages/GrammarDetailPage";
import ListGrammarPage from "./features/grammar/pages/ListGrammarPage";
import BoxLevelReviewPage from "./features/leitnerBox/BoxLevelReviewPage";
import LeitnerBoxPage from "./features/leitnerBox/LeitnerBoxPage";
import LessonDetailPage from "./features/lessons/LessonDetailPage";
import AudioBookDetailPage from "./features/library/AudioBookDetailPage";
import BookDetailPage from "./features/library/BookDetailPage";
import ListBooksPage from "./features/library/ListBooksPage";
import UploadBookPage from "./features/library/UploadBookPage";
import PlacementPage from "./features/placement/PlacementPage";
import ProfilePage from "./features/profile/ProfilePage";
import InvalidDataReportListPage from "./features/reports/InvalidDataReportListPage";
import InvalidDataReportPage from "./features/reports/InvalidDataReportPage";
import ContactUsPage from "./features/settings/ContactUsPage";
import SubscriptionsPage from "./features/settings/SubscriptionsPage";
import ConversationDetailPage from "./features/conversations/ConversationDetailPage";
import LessonVocabsPage from "./features/vocabs/LessonVocabsPage";
import VocabSearchPage from "./features/vocabs/VocabSearchPage";
import LessonVocabTestsPage from "./features/VocabTests/LessonVocabTestsPage";
import { BottomNav, isBottomNavVisible } from "./shared/components/BottomNav";
import { Scaffold } from "./shared/components/Scaffold";
import { DialogHost } from "./shared/dialog/DialogHost";
setupOpenApi();

function AppLayout () {
  const location = useLocation();
  const hasBottomNav = isBottomNavVisible(location.pathname);

  return (
    <Stack
      sx={{
        height: "100dvh",
        minHeight: 0,
        overflow: "hidden",
        position: "relative",
        overscrollBehavior: "none",
      }}
    >
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          position: "relative",
          pb: hasBottomNav ? "calc(env(safe-area-inset-bottom, 0px))" : 0,
        }}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route element={<RequireAuth />}>
            <Route
              path="/lessons/:lessonId/conversations/:id"
              element={<ConversationDetailPage />}
            />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route path="/grammar" element={<ListGrammarPage />} />
            <Route path="/grammars/:id" element={<GrammarDetailPage />} />
            <Route
              path="/languages/:languageId/courses"
              element={<ListCoursesPage />}
            />
            <Route path="/lessons/:id" element={<LessonDetailPage />} />
            <Route path="/lessons/:id/vocabs" element={<LessonVocabsPage />} />
            <Route
              path="/lessons/:id/vocab-tests"
              element={<LessonVocabTestsPage />}
            />
            <Route path="/vocab" element={<VocabSearchPage />} />
            <Route path="/leitner-box" element={<LeitnerBoxPage />} />
            <Route path="/boxlevel/:id" element={<BoxLevelReviewPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route
              path="/settings/subscriptions"
              element={<SubscriptionsPage />}
            />
            <Route path="/contact" element={<ContactUsPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/chat/:chatId" element={<ChatPage />} />
            <Route path="/placement" element={<PlacementPage />} />
            <Route
              path="/report/invalid-data/list"
              element={<InvalidDataReportListPage />}
            />
            <Route path="/report/invalid-data" element={<InvalidDataReportPage />} />
            <Route path="/library/book/:bookId" element={<BookDetailPage />} />
            <Route
              path="/library/audio-book/:audioBookId"
              element={<AudioBookDetailPage />}
            />
            <Route path="/library" element={<ListBooksPage />} />
            <Route
              path="/library/user-books/upload"
              element={<UploadBookPage />}
            />
            <Route path="/courses" element={<ListCoursesPage />} />
            <Route path="/" element={<Navigate to="/courses" replace />} />
            <Route
              path="*"
              element={
                <Scaffold>
                  <h1>404 - Not Found</h1>
                </Scaffold>
              }
            />
          </Route>
        </Routes>
      </Box>

      <BottomNav />
    </Stack>
  );
}

function App () {
  return (
    <BrowserRouter>
      <AppLayout />
      <DialogHost />
    </BrowserRouter>
  );
}

export default App;
