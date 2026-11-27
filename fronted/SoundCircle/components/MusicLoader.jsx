import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

export default function MusicLoader({ color = "#1DB954" }) {
    const [animations] = useState(() => [
        new Animated.Value(10),
        new Animated.Value(10),
        new Animated.Value(10),
        new Animated.Value(10),
    ]);

    useEffect(() => {
        const createAnimation = (anim, delay) => {
            return Animated.sequence([
                Animated.delay(delay),
                Animated.loop(
                    Animated.sequence([
                        Animated.timing(anim, { toValue: 40, duration: 450, useNativeDriver: false }),
                        Animated.timing(anim, { toValue: 10, duration: 450, useNativeDriver: false }),
                    ])
                )
            ]);
        };

        Animated.parallel([
            createAnimation(animations[0], 0),
            createAnimation(animations[1], 150),
            createAnimation(animations[2], 300),
            createAnimation(animations[3], 450),
        ]).start();
    }, [animations]);

    return (
        <View style={styles.container}>
            {animations.map((anim, index) => (
                <Animated.View
                    key={index}
                    style={[styles.bar, { backgroundColor: color, height: anim }]}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 50,
        gap: 6,
    },
    bar: {
        width: 6,
        borderRadius: 3,
    }
});
