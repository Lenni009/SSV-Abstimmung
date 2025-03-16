<script setup lang="ts">
import { computed, ref } from 'vue';
import { useToast } from 'vue-toastification';
import { overrideName } from '../../helpers/nameOverride';
import type { UserObj } from '@/shared/types/user';
import { useNameMapping } from '../../composables/useNameMapping';
import { useCloned } from '@vueuse/core';
import { getBlockStatusUpdate } from '../../helpers/api';
import { errorMessages } from '../../variables/toastMessages';
import { autoAnimateOptions } from '../../variables/animate';
import { useVoteId } from '../../composables/useVoteId';

const toast = useToast();
const { voteId } = useVoteId();

const props = defineProps<{
  connectedUsers: UserObj[];
}>();

const userPublicIds = computed(() => props.connectedUsers.map(({ userPublicId }) => userPublicId));
const { nameMapping } = useNameMapping(userPublicIds);

const mappedConnectedUsers = computed(() =>
  props.connectedUsers.map(({ userPublicId, userName, isBlocked }) => ({
    userName: overrideName(userPublicId, nameMapping.value) ?? userName,
    userPublicId,
    isBlocked,
  }))
);

const { cloned } = useCloned(mappedConnectedUsers);

const validUsers = computed(() => cloned.value.filter((item) => !item.isBlocked));
const blockedUsers = computed(() => cloned.value.filter((item) => item.isBlocked));

const changeBlockStatus = (user: UserObj, newStatus?: boolean) => (user.isBlocked = newStatus ?? !user.isBlocked);

const emit = defineEmits(['block']);

// optimistic rendering for better UX
const requestBlockStatusChange = async (user: UserObj) => {
  const oldBlockStatus = user.isBlocked; // temporary tracking variable
  try {
    changeBlockStatus(user);
    const isBlocked = await getBlockStatusUpdate(voteId.value, user.userPublicId, !user.isBlocked); // variable to store the actual state on the server
    changeBlockStatus(user, Boolean(isBlocked));
    if (isBlocked === !oldBlockStatus) {
      emit('block'); // if client and server agree on the correct state, broadcast the change
    } else {
      toast.error(errorMessages.blockFailed); // if they don't agree, notify the user about the mismatch
    }
  } catch (e) {
    changeBlockStatus(user, oldBlockStatus); // if there's an error somewhere in between, revert to the old state
    console.error(e);
  }
};
</script>

<template>
  <div class="user-sections">
    <article>
      <h3>Aktiv</h3>
      <div
        v-auto-animate="autoAnimateOptions"
        class="user-list"
      >
        <div
          v-for="user in validUsers"
          :key="user.userPublicId"
          class="user-item"
        >
          <BlockButton
            title="Blockieren"
            @click="requestBlockStatusChange(user)"
          />
          <span> {{ user.userName }}</span>
        </div>
      </div>
    </article>

    <article>
      <h3>Blockiert</h3>
      <div
        v-auto-animate="autoAnimateOptions"
        class="user-list"
      >
        <div
          v-for="user in blockedUsers"
          :key="user.userPublicId"
          class="user-item"
        >
          <AddButton
            title="Entblocken"
            @click="requestBlockStatusChange(user)"
          />
          <span>{{ user.userName }}</span>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.user-sections {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1;

  .user-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    .user-item {
      display: flex;
      align-items: baseline;
      gap: 1rem;
    }
  }
}
</style>
