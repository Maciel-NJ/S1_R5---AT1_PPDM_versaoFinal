import { StatusBar } from "expo-status-bar";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useState, useEffect } from "react";
import {StyleSheet, Text, View, TextInput, TouchableOpacity, Alert} from "react-native";
import api from "../../api/api";

export default function CategoriaScreenEditar() {
  const route = useRoute();

  
  const navigation = useNavigation();

 
  const [nomeCategoria, setNomeCategoria] = useState("");
  const [descricaoCategoria, setDescricaoCategoria] = useState("");
  
  const [idCategoria, setIdCategoria] = useState("");

  useEffect(() => {
    if (route.params) {
      setIdCategoria(route.params.id);
      setNomeCategoria(route.params.nome);
      setDescricaoCategoria(route.params.descricao);
    }
  }, [route.params]);
  
  async function salvar() {
    
    if (!nomeCategoria || nomeCategoria.trim().length < 3) {
      Alert.alert("Atencão", "Informe corretamente o nome da categoria");
      return;
    }

    if (!descricaoCategoria || descricaoCategoria.trim().length < 5) {
      Alert.alert("Atencão", "Informe corretamente a descricao da categoria (mínimo 5 caracteres)");
      return;
    }

  
    if (!idCategoria || idCategoria <= 0) {
      Alert.alert("Atencão", "Verifique o ID da categoria");
      return;
    }
    const body = {
      nome: nomeCategoria,
      descricao: descricaoCategoria,
    };

    try {
      await api.put(`/categorias/${idCategoria}`, body);
      console.log(navigation.canGoBack());
      navigation.goBack();
    } catch (error) {
      console.log(error);
      console.log(navigation.canGoBack());
      Alert.alert("Erro", "Não foi possível alterar a categoria");
    }
  }

  return (
    <View style={styles.container}>
      {/* Título da tela */}
      <Text style={styles.titulo}>Alterar Categoria</Text>

      {/* Barra de status do sistema */}
      <StatusBar style="auto" />

      {/* Input do nome da categoria */}
      <TextInput
        placeholder="Digite o nome da categoria"
        value={nomeCategoria}
        onChangeText={setNomeCategoria}
        style={styles.input}
      />
      {/* Input do ID (convertido para string para exibir corretamente) */}

      <TextInput
        placeholder="Digite a descricao da categoria"
        value={descricaoCategoria}
        onChangeText={setDescricaoCategoria}
        style={styles.input}
      />

      {/* Área dos botões */}
      <View style={styles.actions}>

        {/* Botão cancelar */}
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => navigation.goBack()}
        >
          <Text>Cancelar</Text>
        </TouchableOpacity>

        {/* Botão salvar */}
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
