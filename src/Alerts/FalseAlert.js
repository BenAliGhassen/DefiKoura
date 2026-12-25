import Swal from 'sweetalert2'
import FalseAudio from '../Audio/Wrong Sound, Background Sound Effect  Funny Sounds  Background Music  No Copyright Sound.mp3'

export const Faux = (rep, title, timer = 3000) => {
  const audio = new Audio(FalseAudio);

  audio.currentTime = 1.3;
  audio.play()?.catch(err => console.error("Audio play error:", err));
  Swal.fire({
    icon: "error",
    title,
    text: `${rep}`,
    customClass: { htmlContainer: 'falseText' }, // keeps the line breaks
    background: 'rgba(0, 0, 0, 0)',
    backdrop: 'rgba(0, 0, 0, 0.78)', // dark enough to read the text over the page
    color: 'white',
    timer,
    showConfirmButton: false,
    timerProgressBar: true,
    allowOutsideClick: false
  });
}
