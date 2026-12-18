import "./climbtimer.css";
import { useEffect, useRef } from "react";

function ClimbTime({ runningBool, time, setTime, name, onChange }) {
  const timerRef = useRef(null);
  const startRef = useRef(null);
  const lastTimeRef = useRef(0);
  const onChangeRef = useRef(onChange);

  // Always call the newest onChange without making the effect depend on it
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    if (runningBool) {
      startRef.current = Date.now() - lastTimeRef.current;
      timerRef.current = setInterval(() => {
        const newTime = Date.now() - startRef.current;
        setTime(newTime);
        lastTimeRef.current = newTime;
      }, 10);
    } else {
      clearInterval(timerRef.current);
      if (lastTimeRef.current > 0) {
        onChangeRef.current({
          target: {
            name: name,
            value: (lastTimeRef.current / 1000).toFixed(2),
          },
        });
      }
    }

    return () => clearInterval(timerRef.current);
  }, [runningBool, name, setTime]);

  return (
    <div className="child" id="climbtimehead">
      <p id="climbtimetext" className="animated-text">
        {(time / 1000).toFixed(2)} secs
      </p>
    </div>
  );
}

export default ClimbTime;
