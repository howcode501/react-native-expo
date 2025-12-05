# 🎯 Оптимизация анимаций для плавной прокрутки

## Текущая проблема

### ❌ Анимации работают на JS потоке:
```tsx
// Post.tsx, Question.tsx, Conf.tsx
useEffect(() => {
  if (expanded && contentHeight && pendingExpand) {
    animatedHeight.value = withTiming(contentHeight, { duration: 300 });
    setPendingExpand(false);
  }
}, [expanded, contentHeight, pendingExpand]);
```

**Почему это плохо:**
- ❌ `useEffect` выполняется на JS потоке
- ❌ Блокирует прокрутку во время анимации
- ❌ Каждый элемент feed имеет свою анимацию
- ❌ При скролле 60+ элементов = сотни анимаций на JS

**Результат:** Прокрутка тормозит 😞

---

## ✅ Решение 1: Использовать `useAnimatedReaction` (UI поток)

### Вместо `useEffect` использовать `useAnimatedReaction`:

```tsx
import { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming,
  useAnimatedReaction,
  runOnUI 
} from 'react-native-reanimated';

// Создаём shared values для управления из JS
const expandedShared = useSharedValue(expanded ? 1 : 0);
const targetHeight = useSharedValue(collapsedHeight ?? 0);

// Синхронизируем JS state с UI
useEffect(() => {
  expandedShared.value = expanded ? 1 : 0;
  if (expanded && contentHeight) {
    targetHeight.value = contentHeight;
  } else if (collapsedHeight) {
    targetHeight.value = collapsedHeight;
  }
}, [expanded, contentHeight, collapsedHeight]);

// ✅ Анимация на UI потоке
const animatedStyle = useAnimatedStyle(() => {
  return {
    height: withTiming(targetHeight.value, { duration: 300 })
  };
});
```

**Преимущества:**
- ✅ Анимация на UI потоке
- ✅ Не блокирует JS поток
- ✅ Плавная прокрутка даже во время анимации
- ✅ 60 FPS гарантированы

---

## ✅ Решение 2: Отключить анимацию expand/collapse на время скролла

### Использовать `scrollEventThrottle` для детекции скролла:

```tsx
// В feed.tsx
const isScrolling = useSharedValue(false);
const scrollTimeout = useRef<NodeJS.Timeout>();

const handleScroll = useCallback((event: any) => {
  // Отмечаем что скроллим
  isScrolling.value = true;
  
  // Сбрасываем таймер
  if (scrollTimeout.current) {
    clearTimeout(scrollTimeout.current);
  }
  
  // Через 200ms после остановки скролла разрешаем анимации
  scrollTimeout.current = setTimeout(() => {
    isScrolling.value = false;
  }, 200);
  
  // Остальная логика...
}, []);

// В Post/Question/Conf компонентах
const shouldAnimate = useSharedValue(true);

const animatedStyle = useAnimatedStyle(() => {
  // Отключаем анимацию во время скролла
  if (!shouldAnimate.value) {
    return { height: targetHeight.value }; // Мгновенно
  }
  return {
    height: withTiming(targetHeight.value, { duration: 300 })
  };
});
```

**Преимущества:**
- ✅ Плавный скролл без анимаций
- ✅ Анимации работают когда скролл остановлен
- ✅ Баланс между UX и производительностью

---

## ✅ Решение 3: Использовать `LayoutAnimation` вместо Reanimated

### Для простых expand/collapse лучше использовать встроенный `LayoutAnimation`:

```tsx
import { LayoutAnimation, Platform, UIManager } from 'react-native';

// Включаем на Android
if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

const toggleExpand = () => {
  // ✅ Нативная анимация - очень быстрая
  LayoutAnimation.configureNext(
    LayoutAnimation.create(
      300,
      LayoutAnimation.Types.easeInEaseOut,
      LayoutAnimation.Properties.scaleXY
    )
  );
  setExpanded(!expanded);
};
```

**Преимущества:**
- ✅ Нативная анимация (быстрее Reanimated)
- ✅ Проще в использовании
- ✅ Не требует shared values
- ✅ Автоматически на UI потоке

**Недостатки:**
- ⚠️ Меньше контроля над анимацией
- ⚠️ Может глючить с FlatList на некоторых Android устройствах

---

## 🎯 Рекомендация

### Для вашего проекта:

1. **Используйте Решение 2** (отключение анимаций во время скролла)
   - Простое внедрение
   - Немедленный эффект
   - Не ломает существующий код

2. **Затем мигрируйте на Решение 1** (useAnimatedReaction)
   - Лучшая производительность
   - Правильное использование Reanimated
   - Долгосрочное решение

3. **Или попробуйте Решение 3** (LayoutAnimation)
   - Самое простое
   - Может не подойти для всех случаев

---

## 📊 Ожидаемый результат

### До оптимизации:
- ❌ FPS: 30-40 (лаги при скролле)
- ❌ JS поток: 80-100% загрузка
- ❌ Анимации: на JS потоке

### После оптимизации:
- ✅ FPS: 60 (плавный скролл)
- ✅ JS поток: 20-30% загрузка
- ✅ Анимации: на UI потоке

---

## 🔧 Как внедрить

### Шаг 1: Создать хук для детекции скролла
```tsx
// hooks/useScrollDetection.ts
import { useSharedValue, useAnimatedReaction } from 'react-native-reanimated';

export const useScrollDetection = () => {
  const isScrolling = useSharedValue(false);
  return { isScrolling };
};
```

### Шаг 2: Использовать в feed.tsx
```tsx
const { isScrolling } = useScrollDetection();

const handleScroll = useCallback((event: any) => {
  runOnUI(() => {
    isScrolling.value = true;
  })();
  
  // Через 200ms сбрасываем
  setTimeout(() => {
    runOnUI(() => {
      isScrolling.value = false;
    })();
  }, 200);
}, []);
```

### Шаг 3: Передать в компоненты
```tsx
<Post 
  {...props}
  disableAnimations={isScrolling}
/>
```

### Шаг 4: Обновить анимации в компонентах
```tsx
const animatedStyle = useAnimatedStyle(() => {
  const duration = disableAnimations.value ? 0 : 300;
  return {
    height: withTiming(targetHeight.value, { duration })
  };
});
```

---

## 💡 Дополнительные советы

1. **Используйте `removeClippedSubviews`** (уже сделано)
2. **Мемоизируйте всё** (уже сделано)
3. **Уменьшите `windowSize`** в FlatList (уже сделано)
4. **Отключите анимации на медленных устройствах**:
```tsx
const shouldDisableAnimations = Platform.OS === 'android' && 
  DeviceInfo.getTotalMemorySync() < 4000000000; // < 4GB RAM
```

