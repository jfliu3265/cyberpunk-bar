import { useState, useEffect, useRef } from 'react';

interface Props {
  text: string;
  speed?: number;
  onComplete?: () => void;
  className?: string;
}

export default function TypewriterText({ text, speed = 35, onComplete, className }: Props) {
  const [displayed, setDisplayed] = useState('');
  const idxRef = useRef(0);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    idxRef.current = 0;
    completedRef.current = false;
    setDisplayed('');

    const timer = setInterval(() => {
      idxRef.current += 1;
      if (idxRef.current >= text.length) {
        setDisplayed(text);
        clearInterval(timer);
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current?.();
        }
      } else {
        setDisplayed(text.slice(0, idxRef.current));
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed]);

  const skip = () => {
    if (idxRef.current < text.length) {
      setDisplayed(text);
      idxRef.current = text.length;
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }
    }
  };

  return (
    <span className={className} onClick={skip}>
      {displayed}
      {displayed.length < text.length && <span className="cursor">▌</span>}
    </span>
  );
}
