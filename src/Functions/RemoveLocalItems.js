import Swal from 'sweetalert2';

// Back to the home page: forget the match
export function RemoveItems(navigate) {
  localStorage.removeItem('mode');
  localStorage.removeItem('joueur1');
  localStorage.removeItem('joueur2');
  localStorage.removeItem('ScoreJ1');
  localStorage.removeItem('ScoreJ2');
  Swal.close();
  navigate('/');
}
