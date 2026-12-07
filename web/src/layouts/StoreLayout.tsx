import { Outlet } from "react-router-dom";

import Navbar from "@/components/common/Navbar";
import AnnouncementBar from "@/components/common/AnnouncementBar";

export default function StoreLayout() {
  return (
    <div className="flex min-h-screen flex-col">

      <Navbar />

      <AnnouncementBar />

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer will be added later */}

    </div>
  );
}