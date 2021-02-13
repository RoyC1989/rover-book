import React from 'react';
import './App.scss';
import { NavBar, RoverTileSelector } from './siteComponents';
import { 
  BrowserRouter as Router,
  Switch,
  Route
} from "react-router-dom";

function App() {

  return (
    <div className="App is-unselectable">
      <Router>
        <NavBar></NavBar>
        <Switch>
          <Route path="/">
            <RoverTileSelector></RoverTileSelector>
          </Route>
        </Switch>
      </Router>
    </div>
  );
}

export default App;