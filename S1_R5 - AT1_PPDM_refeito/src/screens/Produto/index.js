import { StatusBar } from "expo-status-bar";
import { useState, useEffect, useCallback } from "react";
import {StyleSheet, Text, View, TouchableOpacity, FlatList, Alert, Image,} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import api, { baseURL } from "../../api/api";

export default function ProdutoScreen() {
  
  const navigation = useNavigation();

  
  const [categorias, setCategorias] = useState([]);
  const [produtos, setProdutos] = useState([]);

  async function loadCategorias() {
    try {
      const response = await api.get("/categorias");
      
      setCategorias(response.data.Data || []);
    } catch (error) {
      console.log(error);
    }
  }
  
  useEffect(() => {
    try {
      const setup = async () => {
        await loadData();
        await loadCategorias();
      };
      setup();
    } catch (error) {
      console.log(error);
      Alert.alert("Ocorreu um erro");
    }
  }, []);

  
  useFocusEffect(
    useCallback(() => {
      async function load() {
        await loadData();
        await loadCategorias();
      }
      load();
    }, []),
  );

  // --- Busca o nome da categoria a partir do idCategoria do produto --- //
  function NomeCategoria(idCategoria) {
    const categoria = categorias.find(cat => cat.idCategoria === idCategoria);
    if (categoria) {
      return categoria.nome;
    } else {
      return "Não encontrada";
    }
  }

  // --- Monta a URL completa da imagem a partir do caminho salvo no produto --- //
  function urlImagem(caminhoImagem) {
    if (!caminhoImagem) return null;
    const nomeArquivo = caminhoImagem.split("/").pop();
    return `${baseURL}/images/produto/${nomeArquivo}`;
  }

  async function deletarProduto(id) {
   
    Alert.alert("Confirmação", "Deseja realmente excluir este produto?", [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            
            if (!id || id <= 0) {
              Alert.alert("Atencão", "ID do produto é inválido");
              return;
            }

            
            await api.delete(`/produtos/${id}`);

            
            await loadData();
          } catch (error) {
            
            if (error?.message?.includes("FOREIGN KEY constraint failed")) {
              Alert.alert(
                "Exclusão bloqueada",
                "Esse produto possui pedidos vinculados.",
              );
            } else {
              Alert.alert("Erro", "Não foi possível excluir o produto.");
            }
          }
        },
      },
    ]);
  }

  
  async function loadData() {
    try {
      const response = await api.get("/produtos");
      setProdutos(response.data.Data || []);
    } catch (error) {
      console.log(error);
      Alert.alert("Ocorreu um erro", error.message);
    }
  }

  function editarProduto(item) {
    if (!item) {
      Alert.alert("Atencão", "Selecione um produto para editar");
      return;
    }

    navigation.navigate("ProdutoScreenEditar", {
      id: item.idProduto,
      nome: item.nome,
      descricao: item.descricao,
      preco: item.preco,
      estoque: item.estoque,
      idCategoria: item.idCategoria,
      imagem: item.Imagem,
    });
  }
  
  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      {/* Cabeçalho da tela */}
      <View style={styles.header}>
        <Text style={styles.titleScreen}>Gestão de produtos</Text>

        {/* Botão para adicionar novo produto */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("ProdutoScreenIncluir")}
        >
          <Text style={styles.addButtonText}>+ Novo</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de produtos */}
      <FlatList
        data={produtos}
        keyExtractor={item => String(item.idProduto)} // Define chave única
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Barra lateral decorativa */}
            <View style={styles.sideBar} />

            {/* Imagem do produto */}
            {urlImagem(item.Imagem) && (
              <Image
                source={{ uri: urlImagem(item.Imagem) }}
                style={styles.productImage}
              />
            )}

            <View style={styles.cardInner}>
              <View style={styles.cardContent}>
                {/* Exibição dos dados do produto */}
                <Text style={styles.title}>ID: {item.idProduto}</Text>
                <Text style={styles.title}>Produto: {item.nome}</Text>
                <Text style={styles.title}>Valor R$: {item.preco}</Text>
                <Text style={styles.title}>Estoque: {item.estoque}</Text>
                <Text style={styles.title}>
                  Categoria: {NomeCategoria(item.idCategoria)}
                </Text>
              </View>

              {/* Área de ações */}
              <View style={styles.actions}>
                {/* Botão de editar */}
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => editarProduto(item)} 
                >
                  <Text style={styles.iconText}>✏️ Editar</Text>
                </TouchableOpacity>

                {/* Botão de excluir */}
                <TouchableOpacity
                  style={[styles.iconButton]}
                  onPress={() => deletarProduto(item.idProduto)} 
                >
                  <Text style={styles.iconText}>🗑️ Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  sideBar: {
    width: 6,
    backgroundColor: "#FF9800",
  },
  conteudo: {
    flex: 1,
    padding: 5,
    flexDirection: "column",
  },
  cardInner: {
    flex: 1,
    padding: 16,
  },
  productImage: {
    width: 70,
    height: 70,
    borderRadius: 6,
    marginVertical: 10,
    marginLeft: 5,
    resizeMode: "cover",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  titleScreen: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  }, 
  addButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 25,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 20,
  }, 
  card: {
    flexDirection: "row",
    width: "95%",
    backgroundColor: "#ffffff",
    borderRadius: 6,
    marginTop: 12,
    marginHorizontal: 10,
    overflow: "hidden", 
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },  
    elevation: 2,
  },
  cardContent: {
    marginBottom: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  }, 
  actions: {
    flexDirection: "row",
  },
  iconButton: {
    flex: 1,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
    marginEnd: 5,
  },
  iconText: {
    fontWeight: "600",
  },
});
