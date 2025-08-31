import {useState} from 'react';
import {Button, StyleSheet, Text, TextInput, View} from 'react-native';

export const MessageItem = ({message, onDelete, onEdit}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [texto, setTexto] = useState(message.texto);

  return (
    <View style={styles.container}>
      {isEditing ? (
        <TextInput style={styles.input} value={texto} onChangeText={setTexto} />
      ) : (
        <Text>{message.texto}</Text>
      )}
      <Text style={styles.date}>
        {new Date(message.fecha).toLocaleString()}
      </Text>
      <View style={styles.actions}>
        {isEditing ? (
          <Button
            title="Guardar"
            onPress={() => {
              onEdit(message.id, texto);
              setIsEditing(false);
            }}
          />
        ) : (
          <Button title="Editar" onPress={() => setIsEditing(true)} />
        )}
        <Button
          title="Eliminar"
          color="red"
          onPress={() => onDelete(message.id)}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  constiner: {
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#eee',
    borderRadius: 6,
  },
  input: {
    backgroundColor: 'white',
    padding: 5,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 5,
  },
  date: {
    fontSize: 12,
    color: '#666',
  },
});
