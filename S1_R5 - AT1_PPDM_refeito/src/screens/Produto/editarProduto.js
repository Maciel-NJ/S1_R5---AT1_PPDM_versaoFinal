import { StatusBar } from "expo-status-bar";
import * as ImagePicker from "expo-image-picker";
import api, { baseURL } from "../../api/api";
import { useState, useEffect } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import {StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, Image} from "react-native";
import { Picker } from "@react-native-picker/picker";

export default function ProdutoScreenEditar() {
  const navigation = useNavigation();
  const route = useRoute();
 
  const [nomeProduto, setNomeProduto] = useState(); //nome do produto
  const [idProduto, setIdProduto] = useState(); //id do produto
  const [descricaoProduto, setDescricaoProduto] = useState(); //descricao do produto
  const [valorProduto, setValorProduto] = useState(); //valor do produto
  const [estoqueProduto, setEstoqueProduto] = useState(); //estoque do produto
  const [categorias, setCategorias] = useState([]); //lista de categorias
  const [categoriaId, setCategoriaId] = useState(null); //categoria selecionada
  const [imagemAtual, setImagemAtual] = useState(null); //imagem ja cadastrada no produto
  const [image, setImage] = useState(null); //nova imagem selecionada (opcional)

  useEffect(() => {
    if (route.params) {
      setIdProduto(route.params.id);
      setNomeProduto(route.params.nome);
      setDescricaoProduto(route.params.descricao);
      setValorProduto(String(route.params.preco ?? ""));
      setEstoqueProduto(String(route.params.estoque ?? ""));
      setCategoriaId(route.params.idCategoria);
      setImagemAtual(route.params.imagem);
    }
  }, [route.params]);

  async function loadDataCategorias() {
    try {
      const response = await api.get("/categorias");
      return response.data.Data; 
    } catch (error) {
      console.log(error);
      Alert.alert("Ocorreu um erro", error.message);
    }
  }

  useEffect(() => {
    try {
      const setup = async () => {
        
        const result = await loadDataCategorias();

        
        setCategorias(result || []);
      };
      setup();
    } catch (error) {
      console.log(error);
      Alert.alert("Ocorreu um erro");
    }
  }, []);

  const selecionarImagem = async () => {
    const imagem = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    if (!imagem.canceled) {
      setImage(imagem.assets[0]);
    }
  };

  function urlImagemAtual() {
    if (!imagemAtual) return null;
    const nomeArquivo = imagemAtual.split("/").pop();
    return `${baseURL}/images/produto/${nomeArquivo}`;
  }

  
  async function salvar() {
    
    if (!nomeProduto || nomeProduto.trim().length < 3) {
      Alert.alert("Atencão", "Informe corretamente o nome do produto");
      return;
    }

    if (!descricaoProduto || descricaoProduto.trim().length < 5) {
      Alert.alert("Atencão", "Informe corretamente a descrição do produto (mínimo 5 caracteres)");
      return;
    }

    
    if (!categoriaId) {
      Alert.alert("Atenção", "Selecione uma categoria");
      return;
    }

    
    if (!valorProduto || Number(valorProduto) <= 0) {
      Alert.alert("Atenção", "Informe um valor");
      return;
    }

    if (estoqueProduto === undefined || estoqueProduto === "" || Number(estoqueProduto) < 0) {
      Alert.alert("Atenção", "Informe a quantidade em estoque");
      return;
    }

    if (!idProduto || idProduto <= 0) {
      Alert.alert("Atencão", "Verifique o ID do produto");
      return;
    }

    const formData = new FormData();
    formData.append("nome", nomeProduto);
    formData.append("descricao", descricaoProduto);
    formData.append("idCategoria", categoriaId);
    formData.append("preco", valorProduto);
    formData.append("estoque", estoqueProduto);

    // --- Só envia a imagem se o usuário tiver escolhido uma nova; --- //
    // --- caso contrário, a API mantém a imagem já cadastrada       --- //
    if (image) {
      formData.append("image", {
        uri: image.uri,
        name: image.uri.split("/").pop(),
        type: "image/png",
      });
    }

    try {
      await api.put(`/produtos/${idProduto}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possível alterar o produto");
    }
    
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Alterar Produto</Text>
      <StatusBar style="auto" />

      {/* Campo para nome do produto */}
      <TextInput
        placeholder="Digite o nome do produto"
        value={nomeProduto}
        onChangeText={setNomeProduto}
        style={styles.input}
      />

      {/* Campo para descrição do produto */}
      <TextInput
        placeholder="Digite a descrição do produto"
        value={descricaoProduto}
        onChangeText={setDescricaoProduto}
        style={styles.input}
      />

      {/* Campo para valor do produto */}
      <TextInput
        placeholder="Digite valor do produto"
        value={valorProduto}
        style={styles.input}
        keyboardType="numeric"
        onChangeText={text => {
          
          const cleaned = text.replace(/[^0-9.]/g, "");

         
          const parts = cleaned.split(".");
          if (parts.length > 2) return;

          
          setValorProduto(cleaned);
        }}
      />

      {/* Campo para estoque do produto */}
      <TextInput
        placeholder="Digite a quantidade em estoque"
        value={estoqueProduto}
        style={styles.input}
        keyboardType="numeric"
        onChangeText={text => {
          const cleaned = text.replace(/[^0-9]/g, "");
          setEstoqueProduto(cleaned);
        }}
      />

      {/* Container do seletor de categoria */}
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={categoriaId}
          onValueChange={itemValue => setCategoriaId(itemValue)}
          style={styles.picker}
        >
          {/* Opção padrão */}
          <Picker.Item label="Selecione uma categoria" value={null} />

          {/* Lista dinâmica de categorias */}
          {categorias.map(cat => (
            <Picker.Item key={cat.idCategoria} label={cat.nome} value={cat.idCategoria} />
          ))}
        </Picker>
      </View>

      {/* Pré-visualização da imagem atual ou da nova selecionada */}
      {(image || urlImagemAtual()) && (
        <Image
          source={{ uri: image ? image.uri : urlImagemAtual() }}
          style={styles.previewImage}
        />
      )}

      {/* Botão para trocar a imagem (opcional) */}
      <TouchableOpacity style={styles.imageButton} onPress={selecionarImagem}>
        <Text style={styles.imageButtonText}>
          {image ? "Trocar imagem selecionada" : "Trocar imagem (opcional)"}
        </Text>
      </TouchableOpacity>

      {/* Botão de cancelar */}
      <TouchableOpacity
        style={[styles.button, styles.cancelButton]}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.textButton}>Cancelar</Text>
      </TouchableOpacity>

      {/* Botão de salvar */}
      <TouchableOpacity
        style={[styles.button, styles.saveButton]}
        onPress={salvar}
      >
        <Text style={[styles.textButton, { color: "#fff" }]}>Salvar</Text>
      </TouchableOpacity>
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
    fontSize: 16,
    fontWeight: "bold",
  },
  imageButton: {
    width: "95%",
    height: 50,
    borderWidth: 2,
    borderColor: "#4CAF50",
    borderStyle: "dashed",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#F8FFF8",
  },
  imageButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4CAF50",
  },
  previewImage: {
    width: "95%",
    height: 140,
    borderRadius: 12,
    marginBottom: 16,
    resizeMode: "cover",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    width: "95%",
    height: 50,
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
    width: "95%",
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  }, 
  cancelButton: {
    backgroundColor: "#eee",
  },
  saveButton: {
    backgroundColor: "#4CAF50",
  },
  pickerContainer: {
    width: "95%",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    marginBottom: 16,
  },
  textButton: {
    fontSize: 16,
  },
});
