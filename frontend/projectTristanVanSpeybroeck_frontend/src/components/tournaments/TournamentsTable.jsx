// // illistratie als ik een tabel nodig zou hebben

// import Tournament from "./Tournament";

// function TournamentsTable({ tournaments }) {
//   if (tournaments.length === 0) {
//     return (
//       <div className='alert alert-info'>There are no tournaments yet.</div>
//     );
//   }

//   return (
//     <div>
//       <table className='table table-hover table-responsive'>
//         <thead>
//           <tr>
//             <th>Date</th>
//             <th>User</th>
//             <th>Place</th>
//             <th className='text-end'>Amount</th>
//           </tr>
//         </thead>
//         <tbody>
//           {tournaments.map((tournaments) => (
//             <Tournament key={tournaments.id} {...tournaments} />
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// export default TournamentsTable;
