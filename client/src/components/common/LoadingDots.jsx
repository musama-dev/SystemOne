import MicrosoftStyleLoader from './MicrosoftStyleLoader';

// Unified alias so all modules share the single circular 8-dot MicrosoftStyleLoader
export default function LoadingDots(props) {
  return <MicrosoftStyleLoader {...props} />;
}
