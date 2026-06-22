import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";
import { useState, useEffect } from "react";
import {StyleSheet, Text, View, TextInput, TouchableOpacity, Alert} from "react-native";
import api from "../../api/api";

export default function CategoriaScreenIncluir() {
  const navigation = useNavigation();

  const [nomeCategoria, setNomeCategoria] = useState();
  const [descricaoCategoria, setDescricaoCategoria] = useState();

 
  async function salvar() {
    

    if (!nomeCategoria || nomeCategoria.trim().length < 3) {
      Alert.alert("Atencão", "Informe corretamente o nome da categoria");
      return;
    }
    if (!descricaoCategoria || descricaoCategoria.trim().length < 5) {
      Alert.alert("Atencão", "Informe corretamente a descricao da categoria (mínimo 5 caracteres)");
      return;
    }

    try {
      await api.post("/categorias", {
        nome: nomeCategoria,
        descricao: descricaoCategoria,
      });

      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possível cadastrar a categoria");
    }
  }

  return (
    <View style={styles.container}>
      {/* Título da tela */}
      <Text style={styles.titulo}>Incluir Categoria</Text>

      {/* Barra de status do sistema */}
      <StatusBar style="auto" />

      {/* Input para digitar o nome da categoria */}
      <TextInput
        placeholder="Digite o nome da categoria"
        value={nomeCategoria}
        onChangeText={setNomeCategoria} 
        style={styles.input}
      />
      <TextInput
        placeholder="Digite a descricao da categoria"
        value={descricaoCategoria}
        onChangeText={setDescricaoCategoria} 
        style={styles.input}
      />

      {/* Área dos botões */}
      <View style={styles.actions}>
        {/* Botão cancelar: volta sem salvar */}
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => navigation.goBack()}
        >
          <Text>Cancelar</Text>
        </TouchableOpacity>

        {/* Botão salvar: executa função salvar */}
        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={salvar}
        >
          <Text style={{ color: "#fff" }}>Salvar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Estilos da tela
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  titulo: {
    marginTop: 25,
    marginBottom: 25,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    width: "95%",
  },
  actions: {
    flexDirection: "row", 
    justifyContent: "flex-end", 
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginLeft: 8,
  },
  cancelButton: {
    backgroundColor: "#eee", 
  },
  saveButton: {
    backgroundColor: "#4CAF50", 
  },
});
