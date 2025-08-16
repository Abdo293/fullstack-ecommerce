import React from "react";
import { TopBar } from "./TopBar";
import { MidBar } from "./MidBar";
import { BottomBar } from "./bottomBar/BottomBar";

export const Header = () => {
  return (
    <div>
      <TopBar />
      <MidBar />
      <BottomBar />
    </div>
  );
};
