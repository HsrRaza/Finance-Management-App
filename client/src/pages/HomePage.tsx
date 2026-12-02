import React from "react";
import Text from "../components/HomePage/Text";
import Features from "../components/HomePage/Features";

const HomePage: React.FC = () => {
  return (
    <div className="bg-background text-foreground transition-colors duration-150">
      <div className="max-w-7xl mx-auto">
        <Text />
        <Features />
      </div>
    </div>
  );
};

export default HomePage;
