import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { Colors } from '../../constants/Colors';

interface PieChartProps {
  data: {
    name: string;
    amount: number;
    color: string;
  }[];
  width?: number;
  height?: number;
}

export const CustomPieChart: React.FC<PieChartProps> = ({
  data,
  width = Dimensions.get('window').width - 40,
  height = 200,
}) => {
  // Transform data to match PieChart requirements
  const chartData = data.map(item => ({
    name: item.name,
    population: item.amount, // Use 'population' as accessor expects this key
    color: item.color,
    legendFontColor: '#7F7F7F',
    legendFontSize: 15,
  }));

  const chartConfig = {
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    backgroundColor: Colors.card,
  };

  return (
    <View style={styles.container}>
      <PieChart
        data={chartData}
        width={width}
        height={height}
        chartConfig={chartConfig}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});