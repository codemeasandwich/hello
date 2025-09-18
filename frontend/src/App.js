import React from 'react';
import outline from 'react-outline';
import store from './store/index.jsx'


const styles = outline({
    App: { 
      textAlign: 'center',
      minHeight: '100vh',
      backgroundColor: '#282c34',
      color: 'white'
    },
    header: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 'calc(10px + 2vmin)',
      padding: '20px'
    },
    title: { 
      fontSize: '2.5rem',
      marginBottom: '20px'
    },
    text: {
      fontSize: '1.2rem',
      margin: '10px 0'
    }
});

const AppContainer = styles.App`div`;
const Header = styles.header`header`;
const Title = styles.title`h1`;
const Text = styles.text`p`;

function App() {
  const { test } = store(); 

  const { apiMessage, healthStatus } = test

  return (
    <AppContainer>
      <Header>
        <Title>React + Express + MongoDB</Title>
        <Text>API Message: {apiMessage}</Text>
        <Text>MongoDB Status: {healthStatus}</Text>
        <Text>Edit this file and save to see hot reload in action!</Text>
      </Header>
    </AppContainer>
  );
}

export default App;
