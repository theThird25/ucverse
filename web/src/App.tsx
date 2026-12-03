import { BrowserRouter } from "react-router-dom";

import Navbar from "@/components/common/Navbar";
import AnnouncementBar from "@/components/common/AnnouncementBar";

import { Button } from "@/components/ui/button";

export default function App() {
  return (
    <BrowserRouter>

      <Navbar />

      <AnnouncementBar />

      <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">

        <p className="eyebrow mb-5">
          The UCverse Collection
        </p>

        <h1 className="display-heading">
          WEAR YOUR
          <br />
          PRIDE.
        </h1>

        <p className="mt-6 max-w-lg text-muted-foreground">
          More than merchandise.
          A part of your university journey.
        </p>

        <Button className="mt-8 h-12 rounded-full px-8">
          Shop collection
        </Button>

      </main>

    </BrowserRouter>
  );
}