import { StatusBar } from "expo-status-bar";
import { useState, useEffect, useCallback } from "react";
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Alert} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import api from "../../api/api";

export default function CategoriaScreen() {
  const navigation = useNavigation();

  const [categorias, setCategorias] = useState([]);

  useEffect(() => {
    try {
      const setup = async () => {};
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
      }
      load();
    }, []),
  );

  
  async function loadData() {
    try {
      const response = await api.get("/categorias");
      console.log(response.data.Data);
      setCategorias(response.data.Data); 
    } catch (error) {
      console.log(error);
      Alert.alert("Ocorreu um erro", error.message);
    }
  }

 
  async function deletarCategoria(id) {
    
    Alert.alert("Confirmação", "Deseja realmente excluir esta categoria?", [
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
              Alert.alert("Atencão", "ID da categoria é inválido");
              return;
            }

          
            await api.delete(`/categorias/${id}`);

            
            await loadData();
          } catch (error) {
            
            if (error?.message?.includes("FOREIGN KEY constraint failed")) {
              Alert.alert(
                "Exclusão bloqueada",
                "Essa categoria possui produtos vinculados.",
              );
            } else {
              Alert.alert("Erro", "Não foi possível excluir a categoria.");
            }
          }
        },
      },
    ]);
  }

  
  async function editarCategoria(item) {
    try {
      
      if (!item) {
        Alert.alert("Atencão", "Selecione uma categoria para editar");
        return;
      }

      
      navigation.navigate("CategoriaScreenEditar", {
        id: item.idCategoria,
        nome: item.nome,
        descricao: item.descricao,
      });
    } catch (error) {
      
      if (error?.message?.includes("FOREIGN KEY constraint failed")) {
        Alert.alert(
          "Exclusão bloqueada",
          "Essa categoria possui produtos vinculados.",
        );
      } else {
        Alert.alert("Erro", "Não foi possível excluir a categoria.");
      }
    }
  }

  
  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      {/* Cabeçalho com título e botão de adicionar */}
      <View style={styles.header}>
        <Text style={styles.titleScreen}>Gestão de categorias</Text>

        {/* Botão para navegar para tela de inclusão */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("CategoriaScreenIncluir")}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de categorias */}
      <FlatList
        data={categorias}
        keyExtractor={item => String(item.idCategoria)} // Define chave única
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Barra lateral decorativa */}
            <View style={styles.sideBar} />

            <View style={styles.conteudo}>
              <View style={styles.cardInner}>
                <View style={styles.cardContent}>
                  {/* Exibição dos dados da categoria */}
                  <Text style={styles.title}>ID: {item.idCategoria}</Text>
                  <Text style={styles.title}>Categoria: {item.nome}</Text>
                  <Text style={styles.title}>Descricao: {item.descricao}</Text>
                </View>
              </View>

              {/* Botões de ação */}
              <View style={styles.actions}>
                {/* Botão de editar */}
                <TouchableOpacity
                  style={[styles.iconButton, { backgroundColor: "#E3F2FD" }]}
                  onPress={() => editarCategoria(item)}
                >
                  <Text style={styles.iconText}>✏️ Editar</Text>
                </TouchableOpacity>

                {/* Botão de excluir */}
                <TouchableOpacity
                  style={[styles.iconButton, { backgroundColor: "#FFEBEE" }]}
                  onPress={() => deletarCategoria(item.idCategoria)}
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
