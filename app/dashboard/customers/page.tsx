// App.js - Main application component
'use client';
// use client 
import React, { useState, useEffect } from 'react';
// import FamilyTree from './components/FamilyTree';
import './App.css';

function App() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, this would fetch from your API
    // Simulating API fetch with sample data
    setTimeout(() => {
      // setUserData({
      //   currentUser: {
      //     id: '1',
      //     name: 'John Doe',
      //     image: '../../public/customers/amy-burns.png',
      //     birthDate: '1980-05-15'
      //   },
      //   familyMembers: [
      //     {
      //       id: '2',
      //       name: 'Mary Doe',
      //       relation: 'parent',
      //       image: '/images/mother.jpg',
      //       birthDate: '1955-03-22'
      //     },
      //     {
      //       id: '3',
      //       name: 'Robert Doe',
      //       relation: 'parent',
      //       image: '/images/father.jpg',
      //       birthDate: '1950-11-10'
      //     },
      //     {
      //       id: '4',
      //       name: 'Emma Doe',
      //       relation: 'child',
      //       image: '/images/daughter.jpg',
      //       birthDate: '2010-07-30'
      //     }
      //   ]
      // });
      // setLoading(false);
    }, 1000);
  }, []);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* <FamilyTree userData={userData} /> */}
    </div>
  );
}

export default App;