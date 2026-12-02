import {
 useState,
 useEffect
}
from "react";

import api from "../api/axios";

function Dashboard() {

 const [data,setData]
 = useState({});

 useEffect(()=>{

  loadDashboard();

 },[]);

 const loadDashboard =
 async ()=>{

  const response =
   await api.get(
    "reports/dashboard/"
   );

  setData(
   response.data
  );
 };

 return (

  <div>

   <h2>
    Dashboard
   </h2>

   <p>
    Orders :
    {data.total_orders}
   </p>

   <p>
    Users :
    {data.total_users}
   </p>

   <p>
    Sales :
    ₹
    {data.total_sales}
   </p>

  </div>
 );
}

export default Dashboard;