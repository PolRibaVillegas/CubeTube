import './App.css';
import { VideoList } from './components/VideoList/VideoList';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <img src="/protube-logo-removebg-preview.png" className="App-logo" alt="ProTube" />
        <VideoList />
      </header>
    </div>
  );
}

export default App;
