import {useEffect, useState} from 'react';
import socket from './services/socket';
import api from './services/api';
import {
  Button,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {MessageItem} from './components/MessageItem';

export default function App() {
  const [mensajes, setMensajes] = useState([]);
  const [nuevoTexto, setNuevoTexto] = useState('');
  const [userName, setUserName] = useState('');
  const [userSet, setuserSet] = useState(false);

  useEffect(() => {
    if (!userSet) return;

    cargarMensajes();

    socket.on('nuevo-mensaje', mensaje => {
      setMensajes(prev => [mensaje, ...prev]);
    });

    socket.on('editar-mensaje', mensajeActualizado => {
      setMensajes(prev =>
        prev.map(m =>
          m.id === mensajeActualizado.id ? mensajeActualizado : m,
        ),
      );
      cargarMensajes();
    });

    socket.on('borrar-mensaje', ({id}) => {
      setMensajes(prev => prev.filter(m => m.id !== id));
      cargarMensajes();
    });

    return () => {
      socket.off('nuevo-mensaje');
      socket.off('editar-mensaje');
      socket.off('borrar-mensaje');
    };
  }, [userSet]);

  const cargarMensajes = async () => {
    const {data} = await api.get('/mensajes');
    setMensajes(data);
  };

  const crearMensaje = async () => {
    if (!nuevoTexto.trim()) return;

    await api.post('/mensajes', {texto: nuevoTexto, creadorId: userName});
    setNuevoTexto('');
  };

  const editarMensaje = async (id, texto) => {
    await api.put(`/mensajes/${id}`, {texto});
  };

  const borrarMensaje = async id => {
    await api.delete(`/mensajes/${id}`);
  };

  if (!userSet) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.label}>Ingresa tu nombre:</Text>
        <TextInput
          style={styles.input}
          placeholder="Tu nombre"
          value={userName}
          onChangeText={setUserName}
        />
        <Button
          title="Entrar al chat"
          onPress={() => {
            if (userName.trim()) setuserSet(true);
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Hola, {userName}</Text>
      <View style={styles.form}>
        <TextInput
          value={nuevoTexto}
          onChangeText={setNuevoTexto}
          placeholder="Escribe un mensaje..."
          style={styles.input}
        />
        <Button title="Enviar" onPress={crearMensaje} />
      </View>
      <FlatList
        data={mensajes}
        keyExtractor={item => item.id.toString()}
        renderItem={({item}) => (
          <MessageItem
            message={item}
            onDelete={borrarMensaje}
            onEdit={editarMensaje}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  form: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 4,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 10,
  },
});
