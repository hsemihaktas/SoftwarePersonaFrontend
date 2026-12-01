import { useTheme } from "../hooks/useTheme";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  useTheme();
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <p className="text-6xl font-bold text-gray-200 dark:text-gray-800">
          404
        </p>
        <p className="text-gray-500 dark:text-gray-400 mt-3 mb-6">
          Sayfa bulunamadı.
        </p>
        <Link
          to="/"
          className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700"
        >
          Panoya Dön
        </Link>
      </div>
    </div>
  );
}
