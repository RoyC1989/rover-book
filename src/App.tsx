import React from 'react';
import './App.css';
import { NavBar, Loader } from './siteComponents';
import {
  BrowserRouter as Router,
  Switch,
  Route,
  Link
} from "react-router-dom";

function App() {
  return (
    <div className="App">
      <Router>
        <NavBar></NavBar>
        
      </Router>
    </div>
  );
}

export default App;
