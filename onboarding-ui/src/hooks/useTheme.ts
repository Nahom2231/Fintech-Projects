import {
  useState
} from "react";

export function useTheme() {

  const [
    darkMode,
    setDarkMode
  ] = useState(false);

  const toggleTheme =
    () => {

      setDarkMode(
        !darkMode
      );
    };

  return {

    darkMode,

    toggleTheme

  };
}