import CorrectAudio from '../Audio/Correct Sound Effect  Bgm & Sound Effect.mp3'
import Swal from 'sweetalert2'

export const Correct = (title) => {
  const audio = new Audio(CorrectAudio)
  Swal.fire({
    title,
    icon: "success",
    background: 'rgba(0, 0, 0, 0)',
    backdrop: 'rgba(0, 0, 0, 0.78)', // dark enough to read the text over the page
    color: 'white',
    timer: 3000,
    showConfirmButton: false,
    timerProgressBar: true,
    allowOutsideClick: false
  });
  audio.play()?.catch(err => console.error("Audio play error:", err));
}
