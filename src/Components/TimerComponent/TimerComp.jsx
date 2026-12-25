import './TimerCss.css'

// Only the drawing: the countdown itself is in Functions/useRound.js
function TimerComp({ time, timeCount }) {
  const widthPercent = (time / timeCount) * 100;

  return (
    <div className='timer mx-auto mt-5 mb-5'>
      <div className='time' style={{ width: `${widthPercent}%` }}>
        <h5 className='m-0'>{time}</h5>
      </div>
    </div>
  );
}

export default TimerComp;
